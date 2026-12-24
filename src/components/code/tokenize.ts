const CPP_KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
  'return', 'struct', 'class', 'public', 'private', 'protected', 'virtual', 'override',
  'final', 'const', 'constexpr', 'static', 'inline', 'noexcept', 'template', 'typename',
  'requires', 'new', 'delete', 'nullptr', 'true', 'false', 'try', 'catch', 'throw',
  'namespace', 'using', 'operator', 'this', 'enum', 'mutable', 'explicit', 'friend', 'concept', 'decltype',
  'static_cast', 'dynamic_cast', 'const_cast', 'reinterpret_cast', 'static_assert', 'sizeof', 'consteval',
  'co_yield', 'co_await', 'co_return',
]);

const CPP_TYPES = new Set([
  'int', 'double', 'float', 'char', 'bool', 'void', 'auto', 'size_t', 'std',
  'string', 'string_view', 'vector', 'array', 'map', 'unordered_map', 'set',
  'deque', 'list', 'pair', 'unique_ptr', 'shared_ptr', 'weak_ptr', 'optional',
  'variant', 'mutex', 'lock_guard', 'scoped_lock', 'atomic', 'jthread',
  'integral', 'floating_point', 'long', 'short', 'unsigned', 'signed', 'span', 'function', 'thread', 'future',
  'tuple', 'stack', 'queue', 'unordered_set', 'cout', 'cin', 'endl', 'nullopt', 'move',
]);

interface Token {
  text: string;
  cls?: string;
}

export function tokenizeLine(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [{ text: line, cls: 'tok-pp' }];
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    // Line comment
    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ text: line.slice(i), cls: 'tok-cmt' });
      break;
    }

    // String or char literal
    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j++;
        j++;
      }
      tokens.push({ text: line.slice(i, j + 1), cls: 'tok-str' });
      i = j + 1;
      continue;
    }

    // Number literal
    if (/\d/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[\d.xA-Fa-f]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), cls: 'tok-num' });
      i = j;
      continue;
    }

    // Identifier / keyword / type
    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (CPP_KEYWORDS.has(word)) {
        tokens.push({ text: word, cls: 'tok-kw' });
      } else if (CPP_TYPES.has(word)) {
        tokens.push({ text: word, cls: 'tok-type' });
      } else if (line[j] === '(') {
        tokens.push({ text: word, cls: 'tok-fn' });
      } else {
        tokens.push({ text: word });
      }
      i = j;
      continue;
    }

    tokens.push({ text: line[i] });
    i++;
  }

  return tokens;
}
