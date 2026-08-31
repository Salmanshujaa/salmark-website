import {
  env,
  AutoProcessor,
  CLIPVisionModelWithProjection,
  RawImage,
} from "@huggingface/transformers";

import sharp from "sharp";

// ======================================================
// Local CLIP configuration
// ======================================================

const MODEL_PATH =
  "./models/clip-vit-base-patch32";

// ======================================================
// Disable remote model loading
// ======================================================

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.useBrowserCache = false;

// ======================================================
// Cache
// ======================================================

let processor: any = null;
let visionModel: any = null;

// ======================================================
// Load LOCAL CLIP
// ======================================================

async function loadCLIP() {
  if (processor && visionModel) {
    return {
      processor,
      visionModel,
    };
  }

  console.log(
    "========================================"
  );

  console.log(
    "Loading LOCAL CLIP processor..."
  );

  processor =
    await AutoProcessor.from_pretrained(
      MODEL_PATH
    );

  console.log(
    "LOCAL CLIP processor loaded."
  );

  console.log(
    "Loading LOCAL CLIP vision model..."
  );

  visionModel =
    await CLIPVisionModelWithProjection.from_pretrained(
      MODEL_PATH
    );

  console.log(
    "LOCAL CLIP vision model loaded."
  );

  console.log(
    "========================================"
  );

  return {
    processor,
    visionModel,
  };
}

// ======================================================
// Convert image source into RawImage
//
// Supports:
// 1. https://
// 2. http://
// 3. data:image/...;base64,...
//
// Sharp normalizes the image before RawImage reads it.
// ======================================================

async function loadImage(
  imageSource: string
): Promise<RawImage> {

  if (!imageSource) {
    throw new Error(
      "Image source is required"
    );
  }

  let inputBuffer: Buffer;

  // ====================================================
  // DATA URL
  // ====================================================

  if (
    imageSource.startsWith(
      "data:image/"
    )
  ) {

    console.log(
      "Loading image from DATA URL..."
    );

    const commaIndex =
      imageSource.indexOf(",");

    if (commaIndex === -1) {
      throw new Error(
        "Invalid image data URL"
      );
    }

    const header =
      imageSource.slice(
        0,
        commaIndex
      );

    const base64Data =
      imageSource.slice(
        commaIndex + 1
      );

    const mimeMatch =
      header.match(
        /^data:([^;]+);base64$/
      );

    const mimeType =
      mimeMatch?.[1] ||
      "image/jpeg";

    console.log(
      "DATA IMAGE MIME:",
      mimeType
    );

    inputBuffer =
      Buffer.from(
        base64Data,
        "base64"
      );

    if (
      inputBuffer.length === 0
    ) {
      throw new Error(
        "Image data is empty"
      );
    }

    console.log(
      "DATA IMAGE BYTES:",
      inputBuffer.length
    );

  }

  // ====================================================
  // REMOTE URL
  // ====================================================

  else {

    console.log(
      "Downloading image:"
    );

    console.log(
      imageSource
    );

    const response =
      await fetch(
        imageSource
      );

    if (!response.ok) {
      throw new Error(
        `Could not download image: ${response.status} ${response.statusText}`
      );
    }

    const buffer =
      await response.arrayBuffer();

    if (
      buffer.byteLength === 0
    ) {
      throw new Error(
        "Downloaded image is empty"
      );
    }

    console.log(
      "Image downloaded:",
      buffer.byteLength,
      "bytes"
    );

    inputBuffer =
      Buffer.from(buffer);

  }

  // ====================================================
  // Normalize image with Sharp
  // ====================================================

  console.log(
    "Normalizing image with Sharp..."
  );

  const normalizedBuffer =
    await sharp(
      inputBuffer,
      {
        failOn: "none",
      }
    )
      .rotate()
      .jpeg({
        quality: 95,
      })
      .toBuffer();

  console.log(
    "NORMALIZED IMAGE BYTES:",
    normalizedBuffer.length
  );

  if (
    normalizedBuffer.length === 0
  ) {
    throw new Error(
      "Normalized image is empty"
    );
  }

  // ====================================================
  // Convert Buffer -> ArrayBuffer
  //
  // IMPORTANT:
  // Node 24 + TypeScript can treat Buffer.buffer
  // as ArrayBufferLike / SharedArrayBuffer.
  //
  // We explicitly create a new Uint8Array so Blob
  // receives a compatible ArrayBuffer.
  // ====================================================

  const imageBytes =
    new Uint8Array(
      normalizedBuffer.length
    );

  imageBytes.set(
    normalizedBuffer
  );

  // ====================================================
  // Convert normalized JPEG to Blob
  // ====================================================

  const blob =
    new Blob(
      [imageBytes],
      {
        type: "image/jpeg",
      }
    );

  // ====================================================
  // Load with RawImage
  // ====================================================

  const image =
    await RawImage.fromBlob(
      blob
    );

  console.log(
    "IMAGE LOADED:",
    image.width,
    "x",
    image.height
  );

  return image;
}

// ======================================================
// Normalize embedding
// ======================================================

function normalizeEmbedding(
  values: number[]
): number[] {

  let sum = 0;

  for (
    const value of values
  ) {

    sum +=
      value * value;

  }

  const magnitude =
    Math.sqrt(sum);

  if (
    magnitude === 0
  ) {

    throw new Error(
      "Embedding magnitude is zero"
    );

  }

  return values.map(
    (value) =>
      value / magnitude
  );
}

// ======================================================
// Generate image embedding
// ======================================================

export async function generateImageEmbedding(
  imageSource: string
): Promise<number[]> {

  if (!imageSource) {

    throw new Error(
      "Image source is required"
    );

  }

  // ====================================================
  // Load CLIP
  // ====================================================

  const {
    processor,
    visionModel,
  } =
    await loadCLIP();

  // ====================================================
  // Load image
  // ====================================================

  const image =
    await loadImage(
      imageSource
    );

  // ====================================================
  // Process image
  // ====================================================

  console.log(
    "Processing image with LOCAL CLIP..."
  );

  const imageInputs =
    await processor(
      image
    );

  // ====================================================
  // Run vision model
  // ====================================================

  console.log(
    "Running LOCAL CLIP vision model..."
  );

  const output =
    await visionModel(
      imageInputs
    );

  // ====================================================
  // Get image embedding
  // ====================================================

  const imageEmbeds =
    output?.image_embeds;

  if (!imageEmbeds) {

    throw new Error(
      "CLIP did not return image_embeds"
    );

  }

  const rawEmbedding =
    Array.from(
      imageEmbeds.data
    ) as number[];

  if (
    rawEmbedding.length === 0
  ) {

    throw new Error(
      "CLIP returned an empty embedding"
    );

  }

  // ====================================================
  // Normalize
  // ====================================================

  const embedding =
    normalizeEmbedding(
      rawEmbedding
    );

  // ====================================================
  // Verify 512 dimensions
  // ====================================================

  if (
    embedding.length !== 512
  ) {

    throw new Error(
      `Expected 512-dimensional CLIP embedding, got ${embedding.length}`
    );

  }

  // ====================================================
  // Success
  // ====================================================

  console.log(
    "========================================"
  );

  console.log(
    "CLIP EMBEDDING SUCCESS"
  );

  console.log(
    "Dimensions:",
    embedding.length
  );

  console.log(
    "First values:",
    embedding.slice(
      0,
      5
    )
  );

  console.log(
    "========================================"
  );

  return embedding;
}