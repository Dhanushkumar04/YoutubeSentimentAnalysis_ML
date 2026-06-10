document.addEventListener("DOMContentLoaded", () => {
    const endpoint = "/api/predict/youtube_sentiment";

    // DOM Elements
    const predictionForm = document.getElementById("prediction-form");
    const submitBtn = document.getElementById("submit-btn");
    const btnSpinner = document.getElementById("btn-spinner");

    // Results container states
    const resultStatusTag = document.getElementById("result-status-tag");
    const resultPlaceholder = document.getElementById("result-placeholder");
    const resultLoading = document.getElementById("result-loading");
    const resultContent = document.getElementById("result-content");

    // Results data fields
    const resPredictionValue = document.getElementById("res-prediction-value");
    const resConfidenceBox = document.getElementById("res-confidence-box");
    const resConfidencePercent = document.getElementById("res-confidence-percent");
    const resConfidenceBar = document.getElementById("res-confidence-bar");
    const resExplanationText = document.getElementById("res-explanation-text");
    const resJsonRaw = document.getElementById("res-json-raw");

    // Custom Sliders and Samples configuration

        document.querySelectorAll(".btn-sample").forEach(btn => {
            btn.addEventListener("click", () => {
                const targetId = btn.getAttribute("data-target");
                const val = btn.getAttribute("data-val");
                const input = document.getElementById(targetId);
                if (input) {
                    input.value = val;
                }
            });
        });
        

    // Form Submission
    predictionForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Show loading state
        resultPlaceholder.classList.add("hidden");
        resultContent.classList.add("hidden");
        
        const newsChartCard = document.getElementById("news-chart-card");
        if (newsChartCard) newsChartCard.classList.add("hidden");
        
        resultLoading.classList.remove("hidden");
        resultStatusTag.textContent = "Processing...";
        resultStatusTag.className = "tag tag-accent";
        
        submitBtn.disabled = true;
        btnSpinner.style.display = "inline-block";

        const formData = new FormData(predictionForm);
        const dataObj = {};
        for (const [key, value] of formData.entries()) {
            dataObj[key] = value;
        }

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dataObj)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.error || `Server responded with status ${response.status}`);
            }

            renderResults(result);

        } catch (error) {
            console.error("Prediction error:", error);
            renderError(error.message);
        } finally {
            submitBtn.disabled = false;
            btnSpinner.style.display = "none";
        }
    });

    function renderResults(result) {
        resultLoading.classList.add("hidden");
        resultContent.classList.remove("hidden");
        
        resultStatusTag.textContent = "Analysis Done";
        resultStatusTag.className = "tag tag-accent";

        // Prettify code raw output details
        resJsonRaw.textContent = JSON.stringify(result.raw_output, null, 4);

        // Render explanation
        resExplanationText.innerHTML = formatExplanationText(result.explanation || "No explanation returned.");

        // Custom render output variables

            resPredictionValue.textContent = result.prediction_label;
            resConfidenceBox.classList.add("hidden");
        
    }

    function renderError(errorMessage) {
        resultLoading.classList.add("hidden");
        resultContent.classList.add("hidden");
        
        const newsChartCard = document.getElementById("news-chart-card");
        if (newsChartCard) newsChartCard.classList.add("hidden");
        
        resultPlaceholder.classList.remove("hidden");
        
        resultStatusTag.textContent = "Error Occurred";
        resultStatusTag.className = "tag";
        resultStatusTag.style.borderColor = "#f43f5e";
        resultStatusTag.style.color = "#f43f5e";

        // Show warning inside results area
        resultPlaceholder.querySelector(".empty-state").innerHTML = `
            <div class="empty-icon-wrapper" style="border-color: rgba(244, 63, 94, 0.4); color: #f43f5e; background: rgba(244, 63, 94, 0.08);">
                <svg viewBox="0 0 24 24" width="40" height="40" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
            </div>
            <h4 style="color: #f43f5e;">Prediction Failed</h4>
            <p style="color: var(--text-secondary);">${errorMessage || "An unexpected error occurred during prediction. Please verify your inputs and try again."}</p>
        `;
    }

    function formatExplanationText(text) {
        return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    }
});
