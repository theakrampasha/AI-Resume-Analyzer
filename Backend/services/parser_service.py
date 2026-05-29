import fitz
import re


def extract_text_from_pdf(pdf_path):

    text = ""

    try:

        pdf = fitz.open(pdf_path)

        for page in pdf:

            text += page.get_text()

        pdf.close()

    except Exception as e:

        print("PDF ERROR:", e)

    print(f"Extracted {len(text)} characters from PDF")
    return text


def extract_email(text):

    try:

        email = re.findall(
            r'[\w\.-]+@[\w\.-]+\.\w+',
            text
        )

        if email:
            return email[0]

    except:
        pass

    return "Not Found"


def extract_phone(text):

    try:

        phone = re.findall(
            r'(\+?\d{1,4}[-.\s]??\(?\d{1,3}?\)?[-.\s]??\d{1,4}[-.\s]??\d{1,4}[-.\s]??\d{1,9})',
            text
        )

        if phone:
            return phone[0].strip()

    except:
        pass

    return "Not Found"


def extract_name(text):

    try:

        lines = text.split('\n')

        for line in lines:

            line = line.strip()

            if (
                len(line) > 2
                and len(line) < 30
                and not any(
                    char.isdigit()
                    for char in line
                )
            ):

                return line

    except:
        pass

    return "Unknown"


def parse_resume(pdf_path):

    text = extract_text_from_pdf(
        pdf_path
    )

    return {

        "name":
        extract_name(text),

        "email":
        extract_email(text),

        "phone":
        extract_phone(text),

        "text":
        text
    }