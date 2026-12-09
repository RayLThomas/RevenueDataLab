const { parseDocument, DomUtils } = require("htmlparser2");

const proseTags = new Set(["p", "ul", "ol", "blockquote"]);

module.exports = function newsletterPrompts(html, firstSignup, secondSignup) {
    const markup = String(html);
    const document = parseDocument(markup, { withStartIndices: true, withEndIndices: true });
    const body = DomUtils.findOne(
        node => node.attribs?.class?.split(/\s+/).includes("articleBody"),
        document.children
    );
    if (!body) return markup;

    let words = 0;
    const blocks = [];
    for (const node of body.children) {
        if (!proseTags.has(node.name)) continue;
        const text = DomUtils.textContent(node).trim();
        if (!text) continue;
        words += text.split(/\s+/).length;
        blocks.push({ words, offset: node.endIndex + 1 });
    }

    if (blocks.length < 2) {
        const offset = markup.lastIndexOf("</", body.endIndex);
        return markup.slice(0, offset) + firstSignup + markup.slice(offset);
    }

    const positions = words >= 2000 && blocks.length > 2 ? [1 / 3, 2 / 3] : [1 / 2];
    const offsets = [];
    let previous = -1;
    for (const [index, fraction] of positions.entries()) {
        const target = words * fraction;
        const last = blocks.length - 1 - (positions.length - index);
        let best = previous + 1;
        for (let i = best + 1; i <= last; i++) {
            if (Math.abs(blocks[i].words - target) < Math.abs(blocks[best].words - target)) best = i;
        }
        offsets.push(blocks[best].offset);
        previous = best;
    }

    const signups = [firstSignup, secondSignup];
    let result = markup;
    for (let index = offsets.length - 1; index >= 0; index--) {
        const offset = offsets[index];
        result = result.slice(0, offset) + signups[index] + result.slice(offset);
    }
    return result;
};
