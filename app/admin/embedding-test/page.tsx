"use client";

import { useState } from "react";

export default function EmbeddingTestPage() {

  const [loading, setLoading] =
    useState(false);

  const [result, setResult] =
    useState<any>(null);

  const [error, setError] =
    useState("");

  async function generateEmbedding() {

    setLoading(true);

    setResult(null);

    setError("");

    try {

      const response =
        await fetch(
          "/api/admin/embedding",
          {
            method: "POST",
          }
        );


      const text =
        await response.text();


      let data: any;


      try {

        data =
          JSON.parse(text);

      } catch {

        throw new Error(
          "Server returned invalid JSON:\n\n" +
          text
        );

      }


      console.log(
        "CLIP EMBEDDING API RESPONSE:",
        data
      );


      if (!response.ok) {

        throw new Error(
          data.error ||
          "Failed to generate embedding"
        );

      }


      // ============================================
      // Verify CLIP dimensions
      // ============================================

      if (
        data?.embedding?.dimensions !== 512
      ) {

        throw new Error(
          `Expected 512 dimensions, not ${
            data?.embedding?.dimensions
          }`
        );

      }


      setResult(data);


    } catch (err) {

      console.error(
        "EMBEDDING TEST ERROR:",
        err
      );


      setError(
        err instanceof Error
          ? err.message
          : "Unknown error"
      );


    } finally {

      setLoading(false);

    }

  }


  return (

    <main
      style={{
        maxWidth: "900px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >

      <h1>
        Local CLIP Embedding Test
      </h1>


      <p
        style={{
          color: "#666",
          marginBottom: "25px",
        }}
      >
        Generate a 512-dimensional image
        embedding using local CLIP and save
        it to Supabase.
      </p>


      <button
        onClick={generateEmbedding}
        disabled={loading}
        style={{
          padding: "12px 22px",
          fontSize: "16px",
          cursor: loading
            ? "not-allowed"
            : "pointer",
          borderRadius: "8px",
          border: "1px solid #ccc",
          background: loading
            ? "#eee"
            : "#111",
          color: loading
            ? "#666"
            : "#fff",
        }}
      >

        {loading
          ? "Generating CLIP Embedding..."
          : "Generate CLIP Embedding"}

      </button>


      {error && (

        <div
          style={{
            marginTop: "25px",
            padding: "15px",
            background: "#ffe5e5",
            border: "1px solid #ffaaaa",
            borderRadius: "8px",
            whiteSpace: "pre-wrap",
          }}
        >

          <strong>
            Error:
          </strong>

          <div
            style={{
              marginTop: "8px",
            }}
          >
            {error}
          </div>

        </div>

      )}


      {result && (

        <div
          style={{
            marginTop: "25px",
            padding: "20px",
            background: "#e9ffe9",
            border: "1px solid #99cc99",
            borderRadius: "8px",
          }}
        >

          <h2>
            ✅ Success
          </h2>


          <p>
            <strong>Product ID:</strong>{" "}
            {result.product?.id}
          </p>


          <p>
            <strong>Model:</strong>{" "}
            {result.product?.model_number}
          </p>


          <p>
            <strong>Name:</strong>{" "}
            {result.product?.name}
          </p>


          <p>
            <strong>Embedding dimensions:</strong>{" "}
            {result.embedding?.dimensions}
          </p>


          <p>
            <strong>Saved to Supabase:</strong>{" "}
            {result.embedding?.saved
              ? "YES"
              : "NO"}
          </p>


          <div
            style={{
              marginTop: "15px",
              padding: "12px",
              background: "#fff",
              borderRadius: "6px",
              overflow: "auto",
            }}
          >

            <strong>
              Image:
            </strong>

            <br />

            <a
              href={
                result.product?.image_url
              }
              target="_blank"
              rel="noreferrer"
            >
              {result.product?.image_url}
            </a>

          </div>

        </div>

      )}

    </main>

  );
}