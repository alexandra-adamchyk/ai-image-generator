import express from 'express';
import * as dotenv from 'dotenv';
/* import OpenAI from 'openai'; */

dotenv.config();

const router = express.Router();

/* const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  organization: process.env.OPENAI_ORG_ID,
}); */

router.route('/').get((req, res) => {
  res.status(200).json({ message: 'Hello from DALL-E!' });
});

/* router.route('/').post(async (req, res) => {
  console.log('POST /api/v1/dalle');
  console.log(req.body);
  try {
    const { prompt } = req.body;

    const aiResponse = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      n: 1,
      size: '1024x1024',
      response_format: 'b64_json',
    });

    const image = aiResponse.data[0].b64_json;
    res.status(200).json({ photo: image });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .send(error?.response?.data?.error?.message || 'Something went wrong');
  }
}); */

router.route('/').post(async (req, res) => {
  console.log('POST /api/v1/dalle');
  console.log(req.body);

  try {
    const { prompt } = req.body;

    if (!prompt?.trim()) {
      return res.status(400).json({
        message: 'Prompt is required',
      });
    }

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/bytedance/stable-diffusion-xl-lightning`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          width: 1024,
          height: 1024,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error('Cloudflare error:', errorText);

      return res.status(response.status).json({
        message: 'Image generation failed',
        error: errorText,
      });
    }

    const arrayBuffer = await response.arrayBuffer();
    const image = Buffer.from(arrayBuffer).toString('base64');

    res.status(200).json({
      photo: image,
    });
  } catch (error) {
    console.error('Image generation error:', error);

    res.status(500).send(error.message || 'Something went wrong');
  }
});

export default router;
