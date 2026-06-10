import os
import sys
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import joblib
import numpy as np

app = Flask(__name__)
CORS(app)

# Load the model
model = None
scaler = None
try:
    model_path = os.path.join(os.path.dirname(__file__), "sentiment_analysis_model.pkl")
    vectorizer_path = os.path.join(os.path.dirname(__file__), "vectorizer.pkl")
    model = joblib.load(model_path)
    vectorizer = joblib.load(vectorizer_path)
    print("-> Model loaded successfully!", flush=True)
except Exception as e:
    print(f"Error loading model: {e}", flush=True)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/predict/youtube_sentiment", methods=["POST"])
def predict():
    try:
        data = request.json
        comment = data.get("comment", "").strip()

        if not comment:
            return jsonify({"success": False, "error": "Comment cannot be empty"}), 400

        vectorized_input = vectorizer.transform([comment])
        prediction = int(model.predict(vectorized_input)[0])
        decision_scores = model.decision_function(vectorized_input)[0]

        sentiment_labels = {0: "Negative", 1: "Neutral", 2: "Positive"}
        sentiment_label = sentiment_labels.get(prediction, "Unknown")

        if prediction == 2:  # Positive
            explanation = (
                f"The model analyzed the comment and determined the sentiment is **Positive**. "
                f"The text contains warm, supportive, or enthusiastic language, reflecting viewer appreciation, joy, "
                f"or general approval of the video content."
            )
        elif prediction == 0:  # Negative
            explanation = (
                f"The model analyzed the comment and determined the sentiment is **Negative**. "
                f"The text exhibits frustration, criticism, disappointment, or unhappy remarks, suggesting a bad viewer "
                f"experience or disagreement with the content."
            )
        else:  # Neutral
            explanation = (
                f"The model analyzed the comment and determined the sentiment is **Neutral**. "
                f"The comment appears to be a statement of fact, a question, or a statement lacking emotionally charged "
                f"words, indicating a balanced or indifferent viewer stance."
            )

        scores = {}
        if isinstance(decision_scores, np.ndarray):
            for i, lbl in sentiment_labels.items():
                scores[lbl] = float(decision_scores[i])
        else:
            scores["Score"] = float(decision_scores)

        return jsonify({
            "success": True,
            "prediction": prediction,
            "prediction_label": sentiment_label,
            "explanation": explanation,
            "raw_output": {
                "prediction": prediction,
                "scores": scores
            }
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(sys.exc_info()[1])}), 400

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
