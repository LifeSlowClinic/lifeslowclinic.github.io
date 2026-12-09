# 手機斷行整理：中文依詞斷行，並避免最後一行只剩一兩個字。
# 用法：python3 tools/linebreak.py index.html   （可重複執行，會先清掉舊的標記）
# 需要：pip install jieba opencc-python-reimplemented
import re, sys, logging, warnings
warnings.filterwarnings('ignore')
import jieba
from opencc import OpenCC
jieba.setLogLevel(logging.ERROR)
cc = OpenCC('t2s')

OPEN = set('「『（《〈【(')
CLOSE = set('、，。；：！？」』）》〉】)…')
CLAUSE_END = set('，。；：！？')
STICK_BEFORE = set('的了得著過們嗎呢吧啊喔呀')  # 這些字不跟前面的詞拆開
GLUE_MIN, CLAUSE_MAX, TAIL_MAX = 5, 12, 9

def words(text):
    """Segment Traditional Chinese text; returns list of tokens covering text exactly."""
    out = []
    for part in re.split(r'(&[#\w]+;|\s+)', text):
        if not part:
            continue
        if part.startswith('&') or part.isspace():
            out.append(part); continue
        s = cc.convert(part)
        if len(s) != len(part):
            out.append(part); continue
        i = 0
        for w in jieba.cut(s, HMM=True):
            out.append(part[i:i + len(w)]); i += len(w)
    return out

def is_word(t):
    return bool(t) and not t.isspace() and not t.startswith('&') and not (len(t) == 1 and (t in OPEN or t in CLOSE))

def vis_len(t):
    return 0 if t.isspace() else (1 if t.startswith('&') else len(t))

def build(tokens, tail):
    """Join tokens with <wbr> at word boundaries; tokens[-tail:] are wrapped nowrap."""
    def join(ts, wbr=True):
        s = ''
        for i, t in enumerate(ts):
            if wbr and i and is_word(ts[i - 1]) and is_word(t) and t[0] not in STICK_BEFORE and ts[i - 1][-1] not in OPEN:
                s += '<wbr>'
            s += t
        return s
    if tail <= 0 or tail >= len(tokens):
        return join(tokens) if tail <= 0 else '<span class="nw">' + join(tokens, False) + '</span>'
    head, end = tokens[:-tail], tokens[-tail:]
    # <wbr> 在 nowrap 裡仍會被部分瀏覽器當成斷點，所以尾巴不放 <wbr>
    return join(head) + '<span class="nw">' + join(end, False) + '</span>'

def tail_count(tokens):
    """How many trailing tokens to keep together on the last line."""
    # 1) 最後一個子句夠短，就整句不拆（斷在逗號）
    n, length = 0, 0
    for t in reversed(tokens):
        if n and t and t[-1] in CLAUSE_END:
            break
        n += 1; length += vis_len(t)
        if length > CLAUSE_MAX:
            break
    else:
        return n
    if length <= CLAUSE_MAX and n < len(tokens):
        return n
    # 2) 否則至少留 GLUE_MIN 個字一起
    n, length = 0, 0
    for t in reversed(tokens):
        if length >= GLUE_MIN:
            break
        if length + vis_len(t) > TAIL_MAX and n:
            break
        n += 1; length += vis_len(t)
    return n

def process_inner(inner):
    inner = inner.replace('<wbr>', '')
    inner = re.sub(r'<span class="nw">(.*?)</span>', r'\1', inner)
    parts = re.split(r'(<[^>]+>)', inner)
    # 以 <br> 分段；每段最後一個文字節點做「尾巴不拆」
    seg_ends = set()
    last_text = None
    for i, p in enumerate(parts):
        if p.startswith('<'):
            if re.match(r'<br\b', p) and last_text is not None:
                seg_ends.add(last_text); last_text = None
        elif p.strip():
            last_text = i
    if last_text is not None:
        seg_ends.add(last_text)
    for i, p in enumerate(parts):
        if p.startswith('<') or not p.strip():
            continue
        toks = words(p)
        parts[i] = build(toks, tail_count(toks) if i in seg_ends else 0)
    return ''.join(parts)

PATTERNS = [
    r'(<p class="(?:intro|lead|sum|orig|was)">)(.*?)(</p>)',
    r'(<p class="src">)(.*?)(</p>)',
    r'(<li>)(.*?)(</li>)',
    r'(<a href="[^"]+" target="_blank" rel="noopener">)(.*?)(</a>)',
]

def run(path):
    s = open(path, encoding='utf-8').read()
    for pat in PATTERNS:
        s = re.sub(pat, lambda m: m.group(1) + process_inner(m.group(2)) + m.group(3), s, flags=re.S)
    # footer 的段落
    s = re.sub(r'(<footer>)(.*?)(</footer>)', lambda m: m.group(1) + re.sub(r'(<p>)(.*?)(</p>)', lambda k: k.group(1) + process_inner(k.group(2)) + k.group(3), m.group(2), flags=re.S) + m.group(3), s, flags=re.S)
    open(path, 'w', encoding='utf-8').write(s)

if __name__ == '__main__':
    for f in sys.argv[1:] or ['index.html']:
        run(f)
