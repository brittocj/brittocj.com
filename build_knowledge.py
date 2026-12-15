import re
from html.parser import HTMLParser
from pathlib import Path
import shutil


SITE_ROOT = Path(__file__).parent
BLOG_DIR = SITE_ROOT / "blog"
OUTPUT_FILE = SITE_ROOT / "SITE_KNOWLEDGE.md"
BASE_URL = "https://brittocj.com"


class BlogHTMLParser(HTMLParser):

    def __init__(self):
        super().__init__()
        self.in_title = False
        self.title = ""
        self.description = ""

    def handle_starttag(self, tag, attrs):
        attr_dict = dict(attrs)
        if tag == "title":
            self.in_title = True
        elif tag == "meta" and attr_dict.get("name", "").lower() == "description":
            self.description = attr_dict.get("content", "").strip()

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data.strip()


def extract_post_metadata(html_path: Path):
    parser = BlogHTMLParser()
    parser.feed(html_path.read_text(encoding="utf-8", errors="ignore"))

    # Clean common title suffixes like " | Antony Britto C J"
    clean_title = re.split(r"\s+[|\-—]\s+", parser.title)[0].strip()

    # Build relative URL slug (e.g., /blog/my-post/)
    rel_path = html_path.parent.relative_to(SITE_ROOT)
    url = f"{BASE_URL}/{rel_path.as_posix()}/"

    return {
        "title": clean_title or html_path.parent.name,
        "url": url,
        "description": parser.description or "Technical article on AI, Cloud, and DevOps.",
    }


def generate_blog_markdown() -> str:
    if not BLOG_DIR.exists():
        return ""

    posts = []
    # Find all blog/<slug>/index.html files
    for html_file in sorted(BLOG_DIR.glob("*/index.html")):
        posts.append(extract_post_metadata(html_file))

    lines = [
        "## Blog & Insights (`/blog/`)",
        f"- **Index URL:** {BASE_URL}/blog/",
        f"- **Total Published Articles:** {len(posts)}",
        "- **Articles Directory:**",
    ]

    for post in posts:
        lines.append(f"  - **[{post['title']}]({post['url']})**: {post['description']}")

    return "\n".join(lines)


if __name__ == "__main__":
    blog_section = generate_blog_markdown()
    print(blog_section)
    # Optional: Append or replace the Blog section inside SITE_KNOWLEDGE.md
    if OUTPUT_FILE.exists():
        content = OUTPUT_FILE.read_text(encoding="utf-8")
        marker = "## Blog & Insights"
        if marker in content:
            content = content.split(marker)[0].rstrip() + "\n\n" + blog_section + "\n"
        else:
            content = content.rstrip() + "\n\n" + blog_section + "\n"
        OUTPUT_FILE.write_text(content, encoding="utf-8")
        print(f"\nUpdated {OUTPUT_FILE.name} with {blog_section.count('http') - 1} posts.")
    shutil.copyfile(OUTPUT_FILE, SITE_ROOT / "llms.txt")
    print(f"\nUpdated llms.txt with {OUTPUT_FILE.name}.\n")
