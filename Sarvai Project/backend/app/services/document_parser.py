import os
from typing import Dict, Any, Tuple
import pypdf
import docx
import pandas as pd
from PIL import Image

class DocumentParser:
    @staticmethod
    def parse_file(file_path: str, filename: str) -> Tuple[str, Dict[str, Any], str]:
        ext = os.path.splitext(filename)[1].lower()
        extracted_text = ""
        metadata: Dict[str, Any] = {"filename": filename, "extension": ext}
        summary = ""

        try:
            if ext == ".pdf":
                reader = pypdf.PdfReader(file_path)
                num_pages = len(reader.pages)
                metadata["page_count"] = num_pages
                text_list = []
                for idx, page in enumerate(reader.pages):
                    page_text = page.extract_text() or ""
                    text_list.append(f"--- Page {idx+1} ---\n{page_text}")
                extracted_text = "\n\n".join(text_list)
                summary = (
                    f"PDF Document '{filename}' containing {num_pages} page(s). "
                    f"Extracted approximately {len(extracted_text.split())} words."
                )

            elif ext in [".docx", ".doc"]:
                doc = docx.Document(file_path)
                paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
                metadata["paragraph_count"] = len(paragraphs)
                extracted_text = "\n\n".join(paragraphs)
                summary = (
                    f"Word Document '{filename}' with {len(paragraphs)} paragraph(s). "
                    f"Contains approximately {len(extracted_text.split())} words."
                )

            elif ext in [".csv", ".tsv"]:
                df = pd.read_csv(file_path, sep="," if ext == ".csv" else "\t")
                metadata["rows"] = len(df)
                metadata["columns"] = list(df.columns)
                # Compute quick numeric summary
                numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
                metadata["numeric_columns"] = numeric_cols
                
                # Convert first 15 rows to readable markdown
                preview_md = df.head(15).to_markdown(index=False)
                extracted_text = (
                    f"Dataset Structure:\nRows: {len(df)}, Columns: {', '.join(df.columns)}\n\n"
                    f"Summary Statistics:\n{df.describe().to_string()}\n\n"
                    f"Sample Data:\n{preview_md}"
                )
                summary = f"Spreadsheet '{filename}' with {len(df)} rows and {len(df.columns)} columns ({', '.join(list(df.columns)[:5])})."

            elif ext in [".xlsx", ".xls"]:
                df = pd.read_excel(file_path)
                metadata["rows"] = len(df)
                metadata["columns"] = list(df.columns)
                preview_md = df.head(15).to_markdown(index=False)
                extracted_text = (
                    f"Excel Sheet Structure:\nRows: {len(df)}, Columns: {', '.join(df.columns)}\n\n"
                    f"Summary Statistics:\n{df.describe().to_string()}\n\n"
                    f"Sample Data:\n{preview_md}"
                )
                summary = f"Excel Workbook '{filename}' with {len(df)} records and columns: {', '.join(list(df.columns)[:5])}."

            elif ext in [".txt", ".md", ".json"]:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    extracted_text = f.read()
                metadata["character_count"] = len(extracted_text)
                summary = f"Text file '{filename}' with {len(extracted_text.split())} words."

            elif ext in [".png", ".jpg", ".jpeg", ".webp"]:
                with Image.open(file_path) as img:
                    metadata["width"] = img.width
                    metadata["height"] = img.height
                    metadata["format"] = img.format
                extracted_text = f"[Image File: {filename}, Dimensions: {metadata.get('width')}x{metadata.get('height')}, Format: {metadata.get('format')}]"
                summary = f"Image file '{filename}' ({metadata.get('width')}x{metadata.get('height')} px)."

            else:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    extracted_text = f.read(50000)
                summary = f"File '{filename}' of type {ext}."

        except Exception as e:
            extracted_text = f"Error processing file contents: {str(e)}"
            summary = f"Failed to fully parse {filename}."

        return extracted_text, metadata, summary

document_parser = DocumentParser()

