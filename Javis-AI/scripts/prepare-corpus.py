from pathlib import Path
import re

raw_dir = Path("data/corpus/raw")
output_dir = Path("data/corpus/processed")

output_dir.mkdir(parents=True, exist_ok=True)

word_pattern = re.compile(r"\b[\w'-]+\b")

start_pattern = re.compile(
    r"\*\*\*\s*START OF (?:THE )?PROJECT GUTENBERG EBOOK[^*]*\*\*\*",
    re.IGNORECASE
)

end_pattern = re.compile(
    r"\*\*\*\s*END OF (?:THE )?PROJECT GUTENBERG EBOOK[^*]*\*\*\*",
    re.IGNORECASE
)

books = sorted(raw_dir.glob("*.txt"))

if not books:
    raise RuntimeError("No raw Gutenberg books were found.")

cleaned_books = []

for book in books:
    print(f"\nProcessing: {book.name}")

    text = book.read_text(
        encoding="utf-8",
        errors="replace"
    )

    start = start_pattern.search(text)

    if start is None:
        raise RuntimeError(f"START marker missing in {book.name}")

    end = end_pattern.search(text, start.end())

    if end is None:
        raise RuntimeError(f"END marker missing in {book.name}")

    text = text[start.end():end.start()]

    text = text.replace("\r\n", "\n")
    text = text.replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = text.strip()

    word_count = len(word_pattern.findall(text))

    cleaned_file = output_dir / book.name
    cleaned_file.write_text(text, encoding="utf-8")

    print(f"Cleaned words: {word_count:,}")

    cleaned_books.append(text)

combined = "\n\n".join(cleaned_books)

total_words = len(word_pattern.findall(combined))

# Find a paragraph boundary near the 90% character position.
target = int(len(combined) * 0.90)
split_position = combined.find("\n\n", target)

if split_position == -1:
    split_position = target

training_text = combined[:split_position].strip()
validation_text = combined[split_position:].strip()

training_words = len(word_pattern.findall(training_text))
validation_words = len(word_pattern.findall(validation_text))

(output_dir / "all.txt").write_text(
    combined,
    encoding="utf-8"
)

(output_dir / "training.txt").write_text(
    training_text,
    encoding="utf-8"
)

(output_dir / "validation.txt").write_text(
    validation_text,
    encoding="utf-8"
)

print("\n========== CORPUS SUMMARY ==========")
print(f"Books processed: {len(books)}")
print(f"Total words: {total_words:,}")
print(f"Training words: {training_words:,}")
print(f"Validation words: {validation_words:,}")
print("Preparation completed successfully.")
