"use client";

import { useState } from "react";

const TEST_IMAGE =
  "https://bbrvbmmytyapkmjrkzlx.supabase.co/storage/v1/object/public/product-images/SDBG001.png";

export default function VisualSearchPage() {
  const [loading, setLoading] =
    useState(false);

  const [results, setResults] =
    useState<any[]>([]);

  const [error, setError] =
    useState("");

  async function searchImage() {
    setLoading(true);
    setError("");
    setResults([]);

    try {
      const response = await fetch(
        "/api/admin/visual-search",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            imageUrl: TEST_IMAGE,
          }),
        }
      );

      const text =
        await response.text();

      let data: any;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          "Server returned invalid JSON:\n\n" +
            text
        );
      }

      console.log(
        "VISUAL SEARCH RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Visual search failed"
        );
      }

      setResults(
        data.results || []
      );
    } catch (error) {
      console.error(
        "VISUAL SEARCH ERROR:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unknown error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: "1000px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>
        🔎 Visual Search Test
      </h1>

      <p>
        Testing Local CLIP + pgvector
      </p>

      <div
        style={{
          marginTop: "25px",
          padding: "20px",
          border: "1px solid #ddd",
          borderRadius: "10px",
        }}
      >
        <p>
          <strong>Test image:</strong>
        </p>

        <img
          src={TEST_IMAGE}
          alt="Test product"
          style={{
            width: "200px",
            height: "200px",
            objectFit: "contain",
            border: "1px solid #ddd",
            borderRadius: "8px",
          }}
        />

        <br />

        <button
          onClick={searchImage}
          disabled={loading}
          style={{
            marginTop: "20px",
            padding: "12px 24px",
            borderRadius: "8px",
            border: "none",
            background: "#111",
            color: "#fff",
            cursor: loading
              ? "not-allowed"
              : "pointer",
          }}
        >
          {loading
            ? "Searching..."
            : "Search Similar Products"}
        </button>
      </div>

      {error && (
        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            background: "#ffe5e5",
            border: "1px solid #ffaaaa",
            borderRadius: "8px",
            whiteSpace: "pre-wrap",
          }}
        >
          <strong>Error:</strong>

          <div
            style={{
              marginTop: "8px",
            }}
          >
            {error}
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div
          style={{
            marginTop: "30px",
          }}
        >
          <h2>
            Results
          </h2>

          {results.map(
            (result, index) => (
              <div
                key={
                  `${result.product_id}-${index}`
                }
                style={{
                  display: "flex",
                  gap: "20px",
                  alignItems: "center",
                  padding: "15px",
                  marginBottom: "12px",
                  border:
                    "1px solid #ddd",
                  borderRadius: "10px",
                }}
              >
                <img
                  src={
                    result.image_url
                  }
                  alt=""
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit:
                      "contain",
                  }}
                />

                <div>
                  <h3
                    style={{
                      margin: 0,
                    }}
                  >
                    #{index + 1} — Product{" "}
                    {result.product_id}
                  </h3>

                  <p>
                    Similarity:{" "}
                    <strong>
                      {(
                        result.similarity *
                        100
                      ).toFixed(2)}
                      %
                    </strong>
                  </p>

                  <p
                    style={{
                      fontSize: "12px",
                      color: "#666",
                      wordBreak:
                        "break-all",
                    }}
                  >
                    {result.image_url}
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {!loading &&
        results.length === 0 &&
        !error && (
          <p
            style={{
              marginTop: "25px",
              color: "#666",
            }}
          >
            No results yet.
          </p>
        )}
    </main>
  );
}