import express from "express";
import multer from "multer";
import cors from "cors";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import fs from "fs";
import path from "path";
import os from "os";
import wav from "wav-decoder";

import { analyzeLoudness } from "./analysis/loudnessAnalyzer";
import { analyzeSpectral } from "./analysis/spectralAnalyzer";
import { analyzeStereo } from "./analysis/stereoAnalyzer";
import { analyzeTransients } from "./analysis/transientAnalyzer";
import { scoreMix } from "./analysis/scoringEngine";

const app = express();
app.use(cors());

ffmpeg.setFfmpegPath(ffmpegPath as string);

const upload = multer({ dest: os.tmpdir() });

function decodeToPCM(inputPath: string) {
  return new Promise<any>((resolve, reject) => {
    const outputPath = path.join(os.tmpdir(), `decoded-${Date.now()}.wav`);

    ffmpeg(inputPath)
      .outputOptions(["-f wav", "-acodec pcm_f32le", "-ac 2"])
      .save(outputPath)
      .on("end", async () => {
        const buffer = fs.readFileSync(outputPath);
        fs.unlinkSync(outputPath);

        const decoded = await wav.decode(buffer);

        resolve({
          left: decoded.channelData[0],
          right: decoded.channelData[1] || decoded.channelData[0],
          sampleRate: decoded.sampleRate
        });
      })
      .on("error", reject);
  });
}

app.post("/analyze", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).send("No file");

  try {
    const decoded = await decodeToPCM(req.file.path);
    fs.unlinkSync(req.file.path);

    const { left, right, sampleRate } = decoded;
    const mono = left;

    const loudness = analyzeLoudness(mono);
    const spectral = analyzeSpectral(mono, sampleRate);
    const stereo = analyzeStereo(left, right);
    const transient = analyzeTransients(mono, sampleRate);

    const finalScore = scoreMix({
      ...loudness,
      ...stereo
    });

    res.json({
      loudness,
      spectral,
      stereo,
      transient,
      finalScore
    });
  } catch {
    res.status(500).json({ error: "Audio processing failed" });
  }
});

app.listen(3000, () => {
  console.log("Mix Health running at http://localhost:3000");
});