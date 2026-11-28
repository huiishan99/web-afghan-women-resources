"""Make the site’s original previews with Pillow. Runtime and HTML build do not use Python."""

from pathlib import Path
import argparse

from PIL import Image, ImageDraw, ImageFont


PREVIEWS = {
    'awaaz-afghanistan': ('Awaaz Afghanistan', '410', 'phone', 'clay'),
    'unhcr-afghanistan-protection': ('UNHCR Afghanistan', 'Protection services', 'guide', 'navy'),
    'unhcr-help-by-country': ('UNHCR Help by Country', 'Find your country', 'map', 'blue'),
    'access-now-helpline': ('Access Now', 'Digital security help', 'lock', 'plum'),
    'solax': ('SOLAx', 'Grades 7–12', 'guide', 'clay'),
    'begum-academy': ('Begum Academy', 'Video lessons', 'lesson', 'navy'),
    'darakht-e-danesh': ('Darakht-e Danesh', 'Digital library', 'shelf', 'green'),
    'afghanaid-donate': ('Afghanaid', 'Community livelihoods', 'seeds', 'green'),
    'learn-afghan-donate': ('LEARN Afghan', 'Education for girls', 'lesson', 'clay'),
    'women-for-afghan-women-donate': ('Women for Afghan Women', 'Support services', 'guide', 'plum'),
    'victory-afghanistan-volunteer': ('Victory Afghanistan', 'Teach English online', 'lesson', 'navy'),
    'women-for-afghan-women-volunteer': ('Women for Afghan Women', 'Community volunteering', 'calendar', 'green'),
    'right-to-learn-translation': ('Right to Learn', 'Translate learning materials', 'shelf', 'blue'),
    'zan-times': ('Zan Times', 'Investigations and interviews', 'news', 'plum'),
    'rukhshana-media': ('Rukhshana Media', 'Education, work and health', 'news', 'clay'),
    'the-afghan-times': ('The Afghan Times', 'News and features', 'news', 'navy'),
    'radio-begum': ('Radio Begum', 'School and health broadcasts', 'radio', 'green'),
    'un-women-afghanistan-data': ('UN Women', 'Afghanistan gender data', 'report', 'blue'),
    'right-to-learn-advocacy': ('Right to Learn', 'Education advocacy toolkit', 'report', 'clay'),
    'my-pen-wing-of-bird': ('My Pen Is the Wing of a Bird', 'Short stories', 'book', 'plum'),
    'my-dear-kabul': ('My Dear Kabul', 'Collective diary', 'book', 'navy'),
    'outspoken-sima-samar': ('Outspoken', 'Sima Samar', 'book', 'blue'),
    'the-favored-daughter': ('The Favored Daughter', 'Fawzia Koofi', 'book', 'clay'),
    'hair-on-fire': ('Hair on Fire', 'Afghan women poets', 'book', 'green'),
}

PALETTES = {
    'navy': ('#182a3b', '#bdcade', '#f2e6cf'),
    'blue': ('#22384b', '#a9c8d1', '#eef2db'),
    'clay': ('#56352f', '#e1a38c', '#f6e6ce'),
    'green': ('#253d36', '#b3c9ab', '#ecedce'),
    'plum': ('#442c42', '#d4abc7', '#fff0de'),
}


def generate_preview(title, label, scene, palette, headline_font, text_font):
    dark, accent, paper = PALETTES[palette]
    image = Image.new('RGB', (640, 280), dark)
    draw = ImageDraw.Draw(image)
    title_type = ImageFont.truetype(headline_font, 40)
    label_type = ImageFont.truetype(text_font, 21)
    display_type = ImageFont.truetype(headline_font, 55)

    draw.polygon([(370, 0), (640, 0), (640, 280), (313, 280)], fill=accent)
    for height in [0, 25, 50, 75, 100, 125, 150, 175, 200, 225, 250, 275]:
        draw.line([(555, height), (640, height - 135)], fill=paper, width=1)

    words = title.split()
    lines = [words[0]]
    for word in words[1:]:
        candidate = f'{lines[-1]} {word}'
        if draw.textlength(candidate, font=title_type) > 269:
            lines.append(word)
        else:
            lines[-1] = candidate
    title_top = 102 - 22 * (len(lines) - 1)
    for index, line in enumerate(lines):
        draw.text((30, title_top + 41 * index), line, font=title_type, fill=paper)
    draw.line([(31, title_top - 12), (75, title_top - 12)], fill=accent, width=3)
    draw.text((31, title_top + 41 * len(lines) + 7), label, font=label_type, fill=paper)

    def box(bounds, color, radius=9):
        draw.rounded_rectangle(bounds, radius=radius, fill=color)

    def line(x, y, length, color=dark, width=3):
        draw.line([(x, y), (x + length, y)], fill=color, width=width)

    def rows(x, y, widths, color=dark):
        for index, width in enumerate(widths):
            line(x, y + index * 15, width, color)

    if scene == 'phone':
        box((400, 43, 545, 254), dark, radius=18)
        box((412, 56, 533, 239), paper)
        line(453, 71, 40)
        draw.text((423, 97), '410', font=display_type, fill=dark)
        for y in (173, 194, 215):
            for x in (445, 473, 501):
                draw.ellipse((x - 4, y - 4, x + 4, y + 4), fill=dark)
    elif scene == 'lock':
        box((397, 43, 555, 254), dark, radius=16)
        box((407, 54, 545, 237), paper)
        draw.arc((441, 97, 512, 180), 180, 360, fill=dark, width=9)
        box((430, 134, 523, 195), dark)
        draw.ellipse((470, 151, 483, 164), fill=paper)
        draw.rectangle((474, 158, 479, 174), fill=paper)
    elif scene == 'map':
        box((370, 65, 601, 224), paper)
        for x in (399, 444, 489, 534, 579):
            draw.line([(x, 83), (x, 205)], fill=accent, width=2)
        for y in (101, 137, 173):
            line(387, y, 198, accent)
        route = [(394, 182), (444, 154), (489, 154), (534, 103), (578, 115)]
        draw.line(route, fill=dark, width=6, joint='curve')
        for x, y in (route[0], route[2], route[-1]):
            draw.ellipse((x - 11, y - 11, x + 11, y + 11), fill=dark)
            draw.ellipse((x - 4, y - 4, x + 4, y + 4), fill=paper)
    elif scene == 'lesson':
        box((370, 56, 597, 216), dark)
        box((380, 67, 587, 201), paper)
        box((393, 91, 500, 171), accent)
        draw.polygon([(434, 106), (434, 156), (471, 131)], fill=dark)
        rows(513, 99, [58, 47, 51, 39, 57])
        box((356, 214, 610, 225), dark, radius=4)
    elif scene == 'shelf':
        box((379, 62, 586, 224), paper)
        for x, y, width, color in [(396, 89, 30, dark), (430, 104, 37, accent), (473, 81, 25, dark), (503, 109, 54, accent)]:
            box((x, y, x + width, 188), color, radius=3)
            line(x + 5, y + 15, width - 10, paper)
            line(x + 5, 172, width - 10, paper)
        line(390, 190, 180, dark, width=6)
    elif scene == 'news':
        box((373, 51, 582, 227), paper)
        line(389, 77, 176, dark, width=7)
        line(389, 92, 176, dark)
        box((389, 110, 471, 170), accent, radius=2)
        if palette == 'clay':
            for x in (399, 416, 433, 450):
                draw.line([(x, 159), (x, 119)], fill=dark, width=3)
            line(396, 159, 66)
        elif palette == 'navy':
            draw.polygon([(394, 160), (419, 117), (435, 146), (445, 127), (465, 160)], fill=dark)
        else:
            draw.ellipse((412, 121, 451, 159), outline=dark, width=4)
            line(398, 140, 63)
        rows(483, 113, [80, 67, 75, 52])
        rows(389, 184, [176, 162, 170])
    elif scene in {'guide', 'report'}:
        box((426, 41, 565, 224), dark)
        box((389, 53, 542, 241), paper)
        line(405, 82, 105, dark, width=6)
        for index, y in enumerate((111, 143, 175, 207)):
            box((405, y - 7, 430, y + 7), accent, radius=2)
            line(443, y, 77 - (index % 2) * 15)
        if scene == 'report':
            for y in (111, 143, 175, 207):
                line(410, y, 15)
    elif scene == 'calendar':
        box((368, 65, 587, 221), paper)
        box((368, 65, 587, 98), dark)
        for column in range(5):
            for row in range(3):
                x, y = 384 + column * 38, 112 + row * 32
                box((x, y, x + 29, y + 23), dark if column == row + 1 else accent, radius=3)
    elif scene == 'seeds':
        draw.polygon([(372, 190), (583, 190), (603, 231), (351, 231)], fill=dark)
        for x, height in [(415, 58), (474, 99), (532, 72)]:
            draw.line([(x, 198), (x, 198 - height)], fill=dark, width=5)
            draw.ellipse((x - 29, 195 - height, x, 211 - height), fill=paper)
            draw.ellipse((x, 178 - height, x + 33, 197 - height), fill=paper)
    elif scene == 'radio':
        draw.line([(438, 108), (544, 45)], fill=dark, width=7)
        box((366, 100, 591, 218), paper)
        draw.ellipse((383, 122, 462, 202), fill=dark)
        for length in (13, 23, 33):
            draw.arc((423 - length, 162 - length, 423 + length, 162 + length), 0, 359, fill=accent, width=3)
        box((477, 125, 571, 154), dark, radius=4)
        rows(480, 172, [88, 65])
    elif scene == 'book':
        draw.polygon([(413, 45), (537, 59), (551, 221), (425, 239)], fill=dark)
        draw.polygon([(424, 62), (549, 50), (568, 215), (441, 230)], fill=paper)
        draw.polygon([(424, 62), (549, 50), (552, 67), (427, 81)], fill=dark)
        shape = [(460, 126), (493, 94), (529, 118), (499, 160)]
        draw.polygon(shape, fill=accent)
        draw.line(shape + [shape[0]], fill=dark, width=2)
        draw.line([(477, 183), (527, 177)], fill=dark, width=4)
        draw.line([(488, 194), (519, 191)], fill=dark, width=3)
    else:
        raise ValueError(f'Unknown preview scene: {scene}')
    return image


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--headline-font', default='georgia.ttf')
    parser.add_argument('--text-font', default='arial.ttf')
    args = parser.parse_args()
    destination = Path(__file__).resolve().parents[1] / 'docs' / 'assets' / 'previews'
    destination.mkdir(parents=True, exist_ok=True)
    for resource, preview in PREVIEWS.items():
        image = generate_preview(*preview, args.headline_font, args.text_font)
        image.save(destination / f'{resource}.webp', quality=84, method=6)


if __name__ == '__main__':
    main()
