"use client";

import { useState } from "react";

interface Result {
  product_id: number;
  model_number: string;
  status: "success" | "failed";
  dimensions?: number;
  error?: string;
}

export default function EmbeddingBulkPage() {
  const [running, setRunning] =
    useState(false);

  const [progress, setProgress] =
    useState(0);

  const [total, setTotal] =
    useState(0);

  const [indexed, setIndexed] =
    useState(0);

  const [pending, setPending] =
    useState(0);

  const [successCount, setSuccessCount] =
    useState(0);

  const [failedCount, setFailedCount] =
    useState(0);

  const [logs, setLogs] =
    useState<Result[]>([]);

  const [error, setError] =
    useState("");

  // ============================================
  // Batch size
  // ============================================

  const BATCH_SIZE = 5;


  // ============================================
  // Start / Continue indexing
  // ============================================

  async function startIndexing() {
    if (running) {
      return;
    }

    try {
      setRunning(true);
      setError("");

      setProgress(0);
      setTotal(0);
      setIndexed(0);
      setPending(0);
      setSuccessCount(0);
      setFailedCount(0);
      setLogs([]);

      let previousPending = -1;
      let noProgressCount = 0;

      while (true) {
        const response =
          await fetch(
            "/api/admin/embedding/bulk",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                limit: BATCH_SIZE,
              }),
            }
          );


        const text =
          await response.text();


        let result: any;


        try {
          result =
            JSON.parse(text);
        } catch {
          throw new Error(
            "Server returned invalid JSON:\n\n" +
              text
          );
        }


        console.log(
          "LOCAL CLIP BULK RESPONSE:",
          result
        );


        if (!response.ok) {
          throw new Error(
            result.error ||
              "Bulk CLIP indexing failed"
          );
        }


        // ========================================
        // Update total information
        // ========================================

        setTotal(
          result.total || 0
        );

        setIndexed(
          result.indexed || 0
        );

        setPending(
          result.pending || 0
        );

        setProgress(
          result.progress || 0
        );


        // ========================================
        // Update counters
        // ========================================

        setSuccessCount(
          (current) =>
            current +
            (result.successCount || 0)
        );

        setFailedCount(
          (current) =>
            current +
            (result.failedCount || 0)
        );


        // ========================================
        // Add logs
        // ========================================

        if (
          Array.isArray(
            result.results
          )
        ) {
          setLogs(
            (current) => [
              ...current,
              ...result.results,
            ]
          );
        }


        // ========================================
        // Check progress
        // ========================================

        const currentPending =
          result.pending || 0;


        if (
          currentPending === 0
        ) {
          break;
        }


        // ========================================
        // Prevent endless loop
        // ========================================

        if (
          currentPending ===
          previousPending
        ) {
          noProgressCount++;
        } else {
          noProgressCount = 0;
        }


        previousPending =
          currentPending;


        if (
          noProgressCount >= 3
        ) {
          throw new Error(
            "Indexing stopped because no progress was made for 3 consecutive batches. Check the failed products in the log."
          );
        }


        // ========================================
        // Small pause between batches
        // ========================================

        await new Promise(
          (resolve) =>
            setTimeout(
              resolve,
              500
            )
        );
      }


    } catch (error) {

      console.error(
        "LOCAL CLIP BULK ERROR:",
        error
      );


      setError(
        error instanceof Error
          ? error.message
          : "Bulk CLIP indexing failed"
      );


    } finally {

      setRunning(false);

    }
  }


  // ============================================
  // UI
  // ============================================

  return (
    <main
      className="
        min-h-screen
        bg-gray-50
        p-8
      "
    >

      <div
        className="
          max-w-6xl
          mx-auto
        "
      >

        {/* ================================== */}
        {/* Header */}
        {/* ================================== */}

        <h1
          className="
            text-3xl
            font-bold
            mb-2
          "
        >
          Product Image Embeddings
        </h1>


        <p
          className="
            text-gray-600
            mb-2
          "
        >
          Local CLIP indexing for SALMARK
          visual search.
        </p>


        <p
          className="
            text-sm
            text-gray-500
            mb-8
          "
        >
          Model: Local CLIP
          {" · "}
          Dimensions: 512
          {" · "}
          Batch size: 5
        </p>


        {/* ================================== */}
        {/* Start Button */}
        {/* ================================== */}

        <button
          onClick={
            startIndexing
          }
          disabled={running}
          className="
            bg-black
            text-white
            px-7
            py-3
            rounded-lg
            font-medium
            disabled:opacity-50
            disabled:cursor-not-allowed
          "
        >

          {running
            ? "Indexing..."
            : "🚀 Start / Continue Indexing"}

        </button>


        {/* ================================== */}
        {/* Progress */}
        {/* ================================== */}

        <div
          className="
            bg-white
            border
            rounded-xl
            p-6
            mt-8
          "
        >

          <div
            className="
              flex
              justify-between
              items-center
              mb-3
            "
          >

            <span>
              Progress
            </span>

            <strong>
              {progress}%
            </strong>

          </div>


          <div
            className="
              w-full
              h-4
              bg-gray-200
              rounded-full
              overflow-hidden
            "
          >

            <div
              className="
                h-full
                bg-black
                transition-all
                duration-300
              "
              style={{
                width:
                  `${progress}%`,
              }}
            />

          </div>

        </div>


        {/* ================================== */}
        {/* Statistics */}
        {/* ================================== */}

        <div
          className="
            grid
            grid-cols-2
            md:grid-cols-5
            gap-4
            mt-6
          "
        >

          <Stat
            title="Total"
            value={total}
          />

          <Stat
            title="Indexed"
            value={indexed}
          />

          <Stat
            title="Pending"
            value={pending}
          />

          <Stat
            title="Success"
            value={successCount}
          />

          <Stat
            title="Failed"
            value={failedCount}
          />

        </div>


        {/* ================================== */}
        {/* Error */}
        {/* ================================== */}

        {error && (
          <div
            className="
              mt-6
              p-4
              rounded-xl
              bg-red-100
              text-red-700
              border
              border-red-200
              whitespace-pre-wrap
            "
          >

            <strong>
              Indexing stopped:
            </strong>

            <div className="mt-2">
              {error}
            </div>

          </div>
        )}


        {/* ================================== */}
        {/* Logs */}
        {/* ================================== */}

        {logs.length > 0 && (

          <div
            className="
              bg-white
              border
              rounded-xl
              p-6
              mt-8
            "
          >

            <div
              className="
                flex
                justify-between
                items-center
                mb-4
              "
            >

              <h2
                className="
                  font-bold
                  text-xl
                "
              >
                Processing Log
              </h2>

              <span
                className="
                  text-sm
                  text-gray-500
                "
              >
                {logs.length} processed
              </span>

            </div>


            <div
              className="
                max-h-[500px]
                overflow-y-auto
                space-y-2
              "
            >

              {logs.map(
                (
                  item,
                  index
                ) => (

                  <div
                    key={`${item.product_id}-${index}`}
                    className="
                      flex
                      justify-between
                      items-center
                      gap-4
                      border-b
                      py-3
                      text-sm
                    "
                  >

                    <div>
                      <div
                        className="
                          font-medium
                        "
                      >
                        #{item.product_id}
                        {" "}
                        {item.model_number}
                      </div>
                    </div>


                    {item.status ===
                    "success" ? (

                      <span
                        className="
                          text-green-600
                          font-semibold
                        "
                      >
                        ✓ Success
                        {" "}
                        {item.dimensions
                          ? `(${item.dimensions}D)`
                          : ""}
                      </span>

                    ) : (

                      <span
                        className="
                          text-red-600
                          text-right
                        "
                      >
                        ✗ Failed
                        {item.error
                          ? ` — ${item.error}`
                          : ""}
                      </span>

                    )}

                  </div>

                )
              )}

            </div>

          </div>

        )}


        {/* ================================== */}
        {/* Information */}
        {/* ================================== */}

        <div
          className="
            mt-8
            bg-blue-50
            border
            border-blue-200
            rounded-xl
            p-5
            text-sm
            text-blue-900
          "
        >

          <strong>
            كيف يعمل النظام؟
          </strong>

          <p className="mt-2">
            كل ضغطة تبدأ أو تكمل الفهرسة من
            المنتجات التي لا تملك Embedding
            صالحًا بحجم 512. المنتجات التي تمت
            فهرستها بالفعل لا تتم معالجتها مرة
            أخرى.
          </p>

        </div>

      </div>
    </main>
  );
}


// ============================================
// Stat Component
// ============================================

function Stat({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <div
      className="
        bg-white
        border
        rounded-xl
        p-5
      "
    >

      <div
        className="
          text-sm
          text-gray-500
          mb-1
        "
      >
        {title}
      </div>

      <div
        className="
          text-2xl
          font-bold
        "
      >
        {value}
      </div>

    </div>
  );
}