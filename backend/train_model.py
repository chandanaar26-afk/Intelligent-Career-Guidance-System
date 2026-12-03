"""
Intelligent Career Guidance System - Standalone Model Training & Evaluation Script
Usage:
  python backend/train_model.py
  python backend/train_model.py --csv path/to/dataset.csv --tag my_custom_v1
"""

import sys
import os
import argparse
import json
import pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from ml_engine import train_and_evaluate_model, MODEL_PATH
from db import get_db_connection

def record_model_in_db(metadata):
    """Logs model training run in model_versions database table."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # Mark previous versions as inactive
        cursor.execute("UPDATE model_versions SET is_active = 0;")

        cursor.execute(
            """
            INSERT INTO model_versions
            (
                version_tag,
                model_type,
                dataset_source,
                training_samples,
                train_accuracy,
                val_accuracy,
                macro_f1,
                metrics_json,
                file_path,
                is_active,
                created_at
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 1, NOW())
            """,
            (
                metadata["dataset_version"],
                metadata["model_type"],
                metadata["dataset_source"],
                metadata["total_samples"],
                metadata["train_accuracy"],
                metadata["test_accuracy"],
                metadata["macro_f1"],
                json.dumps(metadata),
                metadata["file_path"]
            )
        )
        conn.commit()
        cursor.close()
        conn.close()
        print("[OK] Recorded model version in database 'model_versions' table.")
    except Exception as e:
        print(f"[WARN] Could not record model in database: {e}")

def main():
    parser = argparse.ArgumentParser(description="Train and evaluate Career Guidance Scikit-learn model.")
    parser.add_argument("--csv", default=None, help="Path to labelled training CSV dataset (optional)")
    parser.add_argument("--tag", default="v2_comprehensive_domain", help="Version identifier tag")
    parser.add_argument("--output", default=MODEL_PATH, help="Target joblib output path")

    args = parser.parse_args()

    df_data = None
    if args.csv:
        if not os.path.exists(args.csv):
            print(f"Error: CSV file not found at '{args.csv}'.")
            sys.exit(1)
        print(f"Loading dataset from: {args.csv}")
        df_data = pd.read_csv(args.csv)

    print("Executing model training & evaluation pipeline...")
    try:
        metadata = train_and_evaluate_model(
            df_data=df_data,
            save_path=args.output,
            dataset_tag=args.tag
        )

        print("\n" + "="*60)
        print("MODEL TRAINING & EVALUATION REPORT")
        print("="*60)
        print(f"Model Type:       {metadata['model_type']}")
        print(f"Dataset Source:   {metadata['dataset_source']}")
        print(f"Dataset Tag:      {metadata['dataset_version']}")
        print(f"Total Samples:    {metadata['total_samples']} (Train: {metadata['train_samples']}, Test: {metadata['test_samples']})")
        print(f"Train Accuracy:   {metadata['train_accuracy'] * 100:.2f}%")
        print(f"Test Accuracy:    {metadata['test_accuracy'] * 100:.2f}%")
        print(f"Macro F1-Score:   {metadata['macro_f1']:.4f}")
        print(f"Weighted F1-Score:{metadata['weighted_f1']:.4f}")
        print(f"Model File Path:  {metadata['file_path']}")
        print("="*60)
        print("Per-Class Test Performance (Sample):")
        for cls, metrics in list(metadata["per_class_metrics"].items())[:6]:
            print(f"  - {cls:<28} Precision: {metrics['precision']:.2f}  Recall: {metrics['recall']:.2f}  F1: {metrics['f1_score']:.2f} (N={metrics['support']})")
        if len(metadata["per_class_metrics"]) > 6:
            print(f"  ... and {len(metadata['per_class_metrics']) - 6} more target classes.")
        print("="*60)
        print(f"\n{metadata['synthetic_notice']}\n")

        record_model_in_db(metadata)

    except Exception as e:
        print(f"Training failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()
