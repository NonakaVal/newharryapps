(() => {
  // Arte original em camadas: fundo -> rabo -> corpo -> roupa -> cabeça -> chapéu -> acessório.
  // Um corpo compartilhado (viewBox 300x360); só cabeça/orelhas/rabo mudam por animal,
  // então cada roupa/chapéu/acessório é desenhado uma vez e veste todos os animais.
  const INK = '#263238';
  const DEFAULT_CHARACTER = {
    animal: 'raposa',
    outfit: 'camiseta-padrao',
    hat: null,
    accessory: null,
    background: 'fundo-padrao'
  };

  const ANIMALS = [
    { id: 'raposa', label: 'Raposa', emoji: '🦊', body: '#f5821f', dark: '#d96a0d', belly: '#fff3e2' },
    { id: 'coelho', label: 'Coelho', emoji: '🐰', body: '#cfd8dc', dark: '#90a4ae', belly: '#ffffff' },
    { id: 'panda', label: 'Panda', emoji: '🐼', body: '#ffffff', dark: '#37474f', belly: '#ffffff' },
    { id: 'leao', label: 'Leão', emoji: '🦁', body: '#f2b33d', dark: '#d98e1b', belly: '#fff3d6' },
    { id: 'sapo', label: 'Sapo', emoji: '🐸', body: '#58cc02', dark: '#46a302', belly: '#eaffd0' },
    { id: 'unicornio', label: 'Unicórnio', emoji: '🦄', body: '#ffffff', dark: '#d7c4f5', belly: '#fff7ff' },
    { id: 'cachorro', label: 'Cachorro', emoji: '🐶', body: '#c98a4b', dark: '#9c6527', belly: '#f7e3c3' },
    { id: 'gato', label: 'Gato', emoji: '🐱', body: '#90a4ae', dark: '#607d8b', belly: '#eceff1' }
  ];
  const ANIMAL_BY_ID = Object.fromEntries(ANIMALS.map(a => [a.id, a]));

  function normalizeCharacter(raw) {
    const c = raw && typeof raw === 'object' ? raw : {};
    return {
      animal: ANIMAL_BY_ID[c.animal] ? c.animal : DEFAULT_CHARACTER.animal,
      outfit: typeof c.outfit === 'string' && c.outfit ? c.outfit : DEFAULT_CHARACTER.outfit,
      hat: typeof c.hat === 'string' && c.hat ? c.hat : null,
      accessory: typeof c.accessory === 'string' && c.accessory ? c.accessory : null,
      background: typeof c.background === 'string' && c.background ? c.background : DEFAULT_CHARACTER.background
    };
  }

  const BACKGROUNDS = {
    'fundo-padrao': `
      <circle cx="150" cy="178" r="142" fill="#bdeaff"/>
      <circle cx="232" cy="72" r="24" fill="#ffc800"/><circle cx="232" cy="72" r="34" fill="#ffc800" opacity=".25"/>
      <ellipse cx="72" cy="92" rx="34" ry="16" fill="#fff" opacity=".9"/><ellipse cx="96" cy="84" rx="24" ry="14" fill="#fff" opacity=".9"/>
      <ellipse cx="150" cy="332" rx="98" ry="15" fill="#000" opacity=".10"/>`,
    'fundo-floresta': `
      <circle cx="150" cy="178" r="142" fill="#c8f2c0"/>
      <path d="M28 300 L58 170 L88 300Z" fill="#2e9e4f"/><path d="M42 238 L58 176 L74 238Z" fill="#37b85c"/>
      <path d="M212 300 L242 158 L272 300Z" fill="#2e9e4f"/><path d="M226 232 L242 168 L258 232Z" fill="#37b85c"/>
      <rect x="52" y="292" width="12" height="26" fill="#8b5a2b"/><rect x="236" y="292" width="12" height="26" fill="#8b5a2b"/>
      <circle cx="66" cy="80" r="7" fill="#ff8fb5"/><circle cx="238" cy="96" r="7" fill="#ffc800"/><circle cx="206" cy="60" r="6" fill="#ff8fb5"/>
      <ellipse cx="150" cy="332" rx="98" ry="15" fill="#1b5e20" opacity=".18"/>`,
    'fundo-praia': `
      <circle cx="150" cy="178" r="142" fill="#aee7ff"/>
      <circle cx="238" cy="70" r="26" fill="#ffc800"/>
      <path d="M8 236 Q60 216 112 236 T216 236 T320 236 L320 360 L8 360Z" fill="#29b6f6"/>
      <path d="M8 292 Q80 268 150 292 T292 292 L292 360 L8 360Z" fill="#ffe3a3"/>
      <path d="M36 252 q14-10 28 0 M210 246 q14-10 28 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="150" cy="332" rx="98" ry="15" fill="#000" opacity=".10"/>`,
    'fundo-espaco': `
      <circle cx="150" cy="178" r="142" fill="#26306e"/>
      <circle cx="52" cy="78" r="4" fill="#fff"/><circle cx="96" cy="44" r="3" fill="#ffe082"/><circle cx="238" cy="58" r="4" fill="#fff"/>
      <circle cx="262" cy="140" r="3" fill="#ffe082"/><circle cx="38" cy="170" r="3" fill="#fff"/><circle cx="210" cy="104" r="3" fill="#fff"/>
      <circle cx="244" cy="96" r="26" fill="#ff8a65"/><ellipse cx="244" cy="100" rx="44" ry="11" fill="none" stroke="#ffd54f" stroke-width="6" transform="rotate(-14 244 100)"/>
      <circle cx="58" cy="250" r="18" fill="#90caf9"/><circle cx="50" cy="242" r="5" fill="#64b5f6"/>
      <ellipse cx="150" cy="332" rx="98" ry="15" fill="#000" opacity=".30"/>`,
    'fundo-arco-iris': `
      <circle cx="150" cy="178" r="142" fill="#e3f2fd"/>
      <path d="M22 300 A128 128 0 0 1 278 300" fill="none" stroke="#ff6b6b" stroke-width="17"/>
      <path d="M40 300 A110 110 0 0 1 260 300" fill="none" stroke="#ffc800" stroke-width="17"/>
      <path d="M58 300 A92 92 0 0 1 242 300" fill="none" stroke="#58cc02" stroke-width="17"/>
      <path d="M76 300 A74 74 0 0 1 224 300" fill="none" stroke="#1cb0f6" stroke-width="17"/>
      <ellipse cx="52" cy="302" rx="38" ry="18" fill="#fff"/><ellipse cx="248" cy="302" rx="38" ry="18" fill="#fff"/>
      <ellipse cx="150" cy="332" rx="98" ry="15" fill="#000" opacity=".10"/>`
  };

  function tail(animal) {
    switch (animal.id) {
      case 'raposa': return `<path d="M196 268 Q282 250 274 168 Q270 122 232 112 Q258 170 224 214 Q200 244 182 246Z" fill="${animal.body}"/><path d="M274 168 Q270 122 232 112 Q246 142 244 172 Q262 176 274 168Z" fill="${animal.belly}"/>`;
      case 'coelho': return `<circle cx="216" cy="282" r="26" fill="#fff"/><circle cx="206" cy="272" r="10" fill="#eceff1"/>`;
      case 'panda': return `<circle cx="212" cy="284" r="18" fill="#37474f"/>`;
      case 'leao': return `<path d="M198 282 Q262 276 258 206" stroke="${animal.dark}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="258" cy="196" r="19" fill="#a85b12"/>`;
      case 'sapo': return '';
      case 'unicornio': return `<path d="M198 252 Q268 250 262 164 Q244 214 214 226 Q196 236 198 252Z" fill="#ff8fb5"/><path d="M210 238 Q252 230 254 178 Q240 214 220 224Z" fill="#8fd0f2"/><path d="M220 228 Q246 218 248 188 Q238 210 228 218Z" fill="#ffe082"/>`;
      case 'cachorro': return `<path d="M196 276 Q258 262 252 200" stroke="${animal.body}" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="252" cy="196" r="11" fill="${animal.belly}"/>`;
      case 'gato': return `<path d="M196 282 Q266 280 264 196" stroke="${animal.body}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M252 238 l16 4 M258 214 l15 2" stroke="${animal.dark}" stroke-width="7" stroke-linecap="round"/>`;
      default: return '';
    }
  }

  function shirtBase(main, dark, emblem) {
    return `
      <path d="M96 196 Q96 262 112 284 L188 284 Q204 262 204 196 Q204 172 178 167 Q166 186 150 186 Q134 186 122 167 Q96 172 96 196Z" fill="${main}"/>
      <path d="M96 196 Q84 188 76 204 Q86 224 102 224 L104 200Z" fill="${dark}"/>
      <path d="M204 196 Q216 188 224 204 Q214 224 198 224 L196 200Z" fill="${dark}"/>
      <path d="M122 167 Q134 186 150 186 Q166 186 178 167 L168 160 Q160 174 150 174 Q140 174 132 160Z" fill="${dark}"/>
      ${emblem || ''}
      <rect x="112" y="272" width="76" height="12" rx="6" fill="${dark}"/>`;
  }
  const starEmblem = `<circle cx="150" cy="224" r="17" fill="#fff" opacity=".92"/><path d="M150 212 L154 221 L163 221 L156 227 L159 236 L150 230 L141 236 L144 227 L137 221 L146 221Z" fill="#ffc800"/>`;

  // Roupa desenhada em duas partes: atrás do corpo (capa/mochila) e na frente (torso).
  function outfitBack(outfitId) {
    if (outfitId === 'capa') return `<path d="M104 176 Q58 220 66 318 Q110 296 128 318 L128 190Z" fill="#e53935"/><path d="M196 176 Q242 220 234 318 Q190 296 172 318 L172 190Z" fill="#c62828"/>`;
    if (outfitId === 'foguete') return `<g transform="rotate(14 222 232)"><path d="M222 150 Q250 188 246 240 L198 240 Q194 188 222 150Z" fill="#eceff1"/><circle cx="222" cy="198" r="13" fill="#1cb0f6" stroke="#90a4ae" stroke-width="4"/><path d="M200 224 Q182 250 184 272 L202 252Z" fill="#ff4b4b"/><path d="M244 224 Q262 250 260 272 L242 252Z" fill="#ff4b4b"/><path d="M212 242 Q222 282 232 242 Q222 252 212 242Z" fill="#ffc800"/></g>`;
    if (outfitId === 'dinossauro') return `<path d="M196 280 Q262 286 268 322 Q226 322 192 302Z" fill="#43a047"/><path d="M210 282 l10-16 8 18 M234 292 l12-14 6 18" fill="#2e7d32"/>`;
    return '';
  }

  function outfitFront(outfitId) {
    switch (outfitId) {
      case 'camiseta-aventura':
        return shirtBase('#ff9600', '#e07b00', `<circle cx="150" cy="224" r="17" fill="#fff"/><path d="M150 210 L156 224 L150 238 L144 224Z" fill="#e53935"/><path d="M136 224 L150 218 L164 224 L150 230Z" fill="#1cb0f6"/>`);
      case 'vestido-estrelas':
        return `<path d="M104 190 Q150 168 196 190 L222 292 Q150 312 78 292Z" fill="#a560e8"/>
          <path d="M104 190 Q84 186 78 204 Q90 222 106 220Z" fill="#7c3aed"/><path d="M196 190 Q216 186 222 204 Q210 222 194 220Z" fill="#7c3aed"/>
          <path d="M122 172 Q150 192 178 172 L168 162 Q150 178 132 162Z" fill="#7c3aed"/>
          ${[[122,222],[160,208],[184,244],[136,262],[104,258]].map(([x,y]) => `<path d="M${x} ${y-9} L${x+3} ${y-2} L${x+10} ${y-2} L${x+4} ${y+3} L${x+6} ${y+10} L${x} ${y+5} L${x-6} ${y+10} L${x-4} ${y+3} L${x-10} ${y-2} L${x-3} ${y-2}Z" fill="#ffe082"/>`).join('')}
          <rect x="86" y="284" width="128" height="11" rx="5" fill="#7c3aed"/>`;
      case 'jaqueta-turma':
        return `${shirtBase('#1cb0f6', '#0e8fd6', '')}
          <path d="M150 186 L150 284" stroke="#0b6fa8" stroke-width="6"/>
          <path d="M122 167 L150 196 L138 210 L112 180Z" fill="#0e8fd6"/><path d="M178 167 L150 196 L162 210 L188 180Z" fill="#0e8fd6"/>
          <rect x="116" y="238" width="24" height="18" rx="4" fill="#0e8fd6"/><rect x="160" y="238" width="24" height="18" rx="4" fill="#0e8fd6"/>
          <circle cx="150" cy="214" r="4" fill="#fff"/><circle cx="150" cy="234" r="4" fill="#fff"/><circle cx="150" cy="254" r="4" fill="#fff"/>`;
      case 'cachecol':
        return `${shirtBase('#26a69a', '#178a7e', starEmblem)}
          <path d="M104 178 Q150 202 196 178 L196 202 Q150 226 104 202Z" fill="#ff6b6b"/>
          <path d="M104 190 Q150 214 196 190 L196 202 Q150 226 104 202Z" fill="#ffc800"/>
          <path d="M172 206 L196 200 L202 262 L178 268Z" fill="#1cb0f6"/><path d="M176 226 L198 220 L200 238 L178 244Z" fill="#58cc02"/>
          <path d="M180 268 l2 14 M190 266 l2 14 M200 262 l2 14" stroke="#1cb0f6" stroke-width="5" stroke-linecap="round"/>`;
      case 'foguete':
        return shirtBase('#5c6bc0', '#3949ab', `<circle cx="150" cy="224" r="16" fill="#fff"/><path d="M150 210 Q160 222 157 234 L143 234 Q140 222 150 210Z" fill="#ff7043"/><circle cx="150" cy="224" r="4" fill="#1cb0f6"/>`);
      case 'capa':
        return shirtBase('#1cb0f6', '#0e8fd6', `<path d="M150 202 L176 214 L168 246 L150 256 L132 246 L124 214Z" fill="#ffc800"/><path d="M150 212 L154 222 L164 222 L156 229 L159 239 L150 232 L141 239 L144 229 L136 222 L146 222Z" fill="#e53935"/>`);
      case 'dinossauro':
        return `${shirtBase('#66bb3a', '#43a047', `<ellipse cx="150" cy="238" rx="24" ry="34" fill="#eaffd0"/><path d="M128 224 h44 M128 242 h44 M132 260 h36" stroke="#b7e39a" stroke-width="5" stroke-linecap="round"/>`)}
          <path d="M104 196 l-16-8 6 22 M196 196 l16-8-6 22" fill="#43a047"/>`;
      case 'astronauta':
        return `${shirtBase('#eceff1', '#b0bec5', `<rect x="126" y="204" width="48" height="40" rx="8" fill="#37474f"/><circle cx="140" cy="218" r="6" fill="#ff5252"/><circle cx="156" cy="218" r="6" fill="#69f0ae"/><rect x="134" y="230" width="32" height="7" rx="3" fill="#ffd54f"/>`)}
          <path d="M104 196 h-8 M196 196 h8" stroke="#90a4ae" stroke-width="8" stroke-linecap="round"/>`;
      case 'camiseta-padrao':
      default:
        return shirtBase('#58cc02', '#46a302', starEmblem);
    }
  }

  function eyes(y = 116, dx = 32) {
    return `<circle cx="${150 - dx}" cy="${y}" r="8" fill="${INK}"/><circle cx="${153 - dx}" cy="${y - 3}" r="2.8" fill="#fff"/>
            <circle cx="${150 + dx}" cy="${y}" r="8" fill="${INK}"/><circle cx="${153 + dx}" cy="${y - 3}" r="2.8" fill="#fff"/>`;
  }
  const cheeks = `<ellipse cx="102" cy="138" rx="11" ry="7" fill="#ff9eb5" opacity=".8"/><ellipse cx="198" cy="138" rx="11" ry="7" fill="#ff9eb5" opacity=".8"/>`;

  function head(animal) {
    switch (animal.id) {
      case 'raposa': return `
        <path d="M92 96 L76 26 L136 62Z" fill="${animal.body}"/><path d="M208 96 L224 26 L164 62Z" fill="${animal.body}"/>
        <path d="M94 82 L86 44 L120 64Z" fill="#ffb3c7"/><path d="M206 82 L214 44 L180 64Z" fill="#ffb3c7"/>
        <path d="M76 26 L92 58 L84 62Z" fill="${INK}"/><path d="M224 26 L208 58 L216 62Z" fill="${INK}"/>
        <ellipse cx="150" cy="118" rx="66" ry="58" fill="${animal.body}"/>
        <path d="M92 126 Q96 172 150 176 Q204 172 208 126 Q186 148 150 148 Q114 148 92 126Z" fill="${animal.belly}"/>
        <ellipse cx="150" cy="152" rx="30" ry="22" fill="${animal.belly}"/>
        <ellipse cx="150" cy="140" rx="13" ry="9" fill="${INK}"/>
        <path d="M150 149 Q150 158 140 160 M150 149 Q150 158 160 160" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        ${eyes()}${cheeks}`;
      case 'coelho': return `
        <ellipse cx="112" cy="52" rx="19" ry="52" fill="${animal.body}" transform="rotate(-9 112 52)"/>
        <ellipse cx="188" cy="52" rx="19" ry="52" fill="${animal.body}" transform="rotate(9 188 52)"/>
        <ellipse cx="112" cy="56" rx="9" ry="36" fill="#ffb3c7" transform="rotate(-9 112 56)"/>
        <ellipse cx="188" cy="56" rx="9" ry="36" fill="#ffb3c7" transform="rotate(9 188 56)"/>
        <ellipse cx="150" cy="122" rx="62" ry="56" fill="${animal.body}"/>
        <ellipse cx="150" cy="148" rx="34" ry="26" fill="#fff"/>
        <path d="M141 138 Q150 132 159 138 Q155 147 150 147 Q145 147 141 138Z" fill="#ff8fb5"/>
        <path d="M150 147 L150 154" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <rect x="140" y="154" width="20" height="17" rx="4" fill="#fff" stroke="#b0bec5" stroke-width="2"/><path d="M150 154 L150 171" stroke="#b0bec5" stroke-width="2"/>
        ${eyes(114)}${cheeks}`;
      case 'panda': return `
        <circle cx="96" cy="72" r="27" fill="${animal.dark}"/><circle cx="204" cy="72" r="27" fill="${animal.dark}"/>
        <circle cx="96" cy="72" r="13" fill="#546e7a"/><circle cx="204" cy="72" r="13" fill="#546e7a"/>
        <ellipse cx="150" cy="122" rx="64" ry="58" fill="#fff"/>
        <ellipse cx="117" cy="116" rx="17" ry="22" fill="${animal.dark}" transform="rotate(-18 117 116)"/>
        <ellipse cx="183" cy="116" rx="17" ry="22" fill="${animal.dark}" transform="rotate(18 183 116)"/>
        <circle cx="118" cy="114" r="7" fill="#fff"/><circle cx="182" cy="114" r="7" fill="#fff"/>
        <circle cx="118" cy="115" r="3.6" fill="${INK}"/><circle cx="182" cy="115" r="3.6" fill="${INK}"/>
        <ellipse cx="150" cy="142" rx="11" ry="8" fill="${INK}"/>
        <path d="M138 158 Q150 166 162 158" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        ${cheeks}`;
      case 'leao': return `
        <g fill="#a85b12">${Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return `<circle cx="${(150 + Math.cos(a) * 66).toFixed(1)}" cy="${(118 + Math.sin(a) * 62).toFixed(1)}" r="27"/>`;
        }).join('')}</g>
        <circle cx="150" cy="118" r="70" fill="#c46a10"/>
        <circle cx="102" cy="76" r="16" fill="${animal.body}"/><circle cx="198" cy="76" r="16" fill="${animal.body}"/>
        <ellipse cx="150" cy="122" rx="56" ry="52" fill="${animal.body}"/>
        <ellipse cx="150" cy="148" rx="32" ry="24" fill="${animal.belly}"/>
        <path d="M138 138 Q150 131 162 138 Q157 148 150 148 Q143 148 138 138Z" fill="#8d4e00"/>
        <path d="M150 148 Q150 157 140 159 M150 148 Q150 157 160 159" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        ${eyes(112, 28)}${cheeks}`;
      case 'sapo': return `
        <circle cx="108" cy="72" r="24" fill="${animal.body}"/><circle cx="192" cy="72" r="24" fill="${animal.body}"/>
        <circle cx="108" cy="72" r="15" fill="#fff"/><circle cx="192" cy="72" r="15" fill="#fff"/>
        <circle cx="108" cy="74" r="7.5" fill="${INK}"/><circle cx="192" cy="74" r="7.5" fill="${INK}"/>
        <circle cx="111" cy="70" r="2.6" fill="#fff"/><circle cx="195" cy="70" r="2.6" fill="#fff"/>
        <ellipse cx="150" cy="130" rx="70" ry="52" fill="${animal.body}"/>
        <ellipse cx="150" cy="152" rx="42" ry="26" fill="${animal.belly}"/>
        <path d="M106 138 Q150 168 194 138" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="140" cy="126" r="3" fill="${animal.dark}"/><circle cx="160" cy="126" r="3" fill="${animal.dark}"/>
        <ellipse cx="98" cy="146" rx="12" ry="7" fill="#ff9eb5" opacity=".85"/><ellipse cx="202" cy="146" rx="12" ry="7" fill="#ff9eb5" opacity=".85"/>`;
      case 'unicornio': return `
        <path d="M196 62 Q240 92 228 168 Q214 126 196 112Z" fill="#ff8fb5"/>
        <path d="M202 84 Q232 112 224 158 Q212 124 200 112Z" fill="#8fd0f2"/>
        <path d="M92 92 L84 44 L122 66Z" fill="#fff"/><path d="M208 92 L216 44 L178 66Z" fill="#fff"/>
        <path d="M96 80 L91 56 L112 68Z" fill="#ffb3c7"/><path d="M204 80 L209 56 L188 68Z" fill="#ffb3c7"/>
        <path d="M150 6 L166 66 L134 66Z" fill="#ffc800"/><path d="M141 38 L159 38 M137 52 L163 52" stroke="#e0a800" stroke-width="4"/>
        <path d="M104 76 Q126 44 150 58 Q174 44 196 76 Q176 62 150 72 Q124 62 104 76Z" fill="#c39bd3"/>
        <ellipse cx="150" cy="122" rx="62" ry="56" fill="#fff"/>
        <ellipse cx="150" cy="150" rx="34" ry="25" fill="#ffeef6"/>
        <circle cx="140" cy="146" r="3.4" fill="#d6336c"/><circle cx="160" cy="146" r="3.4" fill="#d6336c"/>
        <path d="M138 160 Q150 168 162 160" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        ${eyes(114)}${cheeks}`;
      case 'cachorro': return `
        <path d="M92 78 Q56 92 62 152 Q66 184 92 178 Q106 132 104 92Z" fill="${animal.dark}"/>
        <path d="M208 78 Q244 92 238 152 Q234 184 208 178 Q194 132 196 92Z" fill="${animal.dark}"/>
        <ellipse cx="150" cy="120" rx="64" ry="58" fill="${animal.body}"/>
        <ellipse cx="184" cy="104" rx="24" ry="20" fill="${animal.dark}" opacity=".55"/>
        <ellipse cx="150" cy="150" rx="36" ry="27" fill="${animal.belly}"/>
        <ellipse cx="150" cy="140" rx="14" ry="10" fill="${INK}"/>
        <path d="M150 150 Q150 159 140 161 M150 150 Q150 159 160 161" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <path d="M141 164 Q150 182 159 164 Q150 170 141 164Z" fill="#ff8fb5"/>
        ${eyes()}${cheeks}`;
      case 'gato': return `
        <path d="M94 96 L82 34 L138 62Z" fill="${animal.body}"/><path d="M206 96 L218 34 L162 62Z" fill="${animal.body}"/>
        <path d="M97 82 L90 50 L122 66Z" fill="#ffb3c7"/><path d="M203 82 L210 50 L178 66Z" fill="#ffb3c7"/>
        <ellipse cx="150" cy="122" rx="64" ry="56" fill="${animal.body}"/>
        <path d="M126 72 l4 16 M150 68 l0 17 M174 72 l-4 16" stroke="${animal.dark}" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="150" cy="150" rx="34" ry="25" fill="${animal.belly}"/>
        <path d="M141 140 Q150 134 159 140 Q155 149 150 149 Q145 149 141 140Z" fill="#ff8fb5"/>
        <path d="M150 149 Q150 157 141 159 M150 149 Q150 157 159 159" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M84 140 L116 146 M86 158 L116 154 M216 140 L184 146 M214 158 L184 154" stroke="#eceff1" stroke-width="3.4" stroke-linecap="round"/>
        ${eyes(114)}${cheeks}`;
      default: return '';
    }
  }

  function hatLayer(hatId, animal) {
    const lift = animal.id === 'coelho' ? -6 : animal.id === 'leao' ? -14 : 0;
    switch (hatId) {
      case 'bone': return `<g transform="translate(0 ${lift})"><path d="M92 80 Q150 22 208 80 L208 90 L92 90Z" fill="#e53935"/><ellipse cx="150" cy="92" rx="84" ry="13" fill="#b71c1c"/><circle cx="150" cy="42" r="10" fill="#ffc800"/></g>`;
      case 'oculos': return `<g><rect x="88" y="100" width="52" height="34" rx="14" fill="#263238"/><rect x="160" y="100" width="52" height="34" rx="14" fill="#263238"/><rect x="138" y="110" width="24" height="8" fill="#263238"/><path d="M96 108 l26 18 M168 108 l26 18" stroke="#90caf9" stroke-width="6" stroke-linecap="round" opacity=".8"/></g>`;
      case 'cartola': return `<g transform="translate(0 ${lift})"><rect x="106" y="6" width="88" height="72" rx="8" fill="#37474f"/><rect x="106" y="58" width="88" height="16" fill="#ff4b8a"/><ellipse cx="150" cy="82" rx="76" ry="13" fill="#263238"/></g>`;
      case 'coroa': return `<g transform="translate(0 ${lift})"><path d="M104 84 L100 38 L128 62 L150 26 L172 62 L200 38 L196 84Z" fill="#ffc800" stroke="#e0a800" stroke-width="4" stroke-linejoin="round"/><circle cx="150" cy="70" r="8" fill="#ff4b8a"/><circle cx="122" cy="72" r="6" fill="#1cb0f6"/><circle cx="178" cy="72" r="6" fill="#58cc02"/></g>`;
      default: return '';
    }
  }

  function accessoryLayer(accessoryId) {
    switch (accessoryId) {
      case 'violao': return `<g transform="rotate(-24 238 252)"><ellipse cx="238" cy="270" rx="31" ry="37" fill="#b5651d"/><ellipse cx="238" cy="242" rx="23" ry="25" fill="#cd7f32"/><circle cx="238" cy="258" r="11" fill="#5d3a1a"/><rect x="232" y="176" width="12" height="58" rx="5" fill="#8b5a2b"/><rect x="228" y="160" width="20" height="21" rx="5" fill="#5d3a1a"/></g>`;
      case 'microfone': return `<g transform="rotate(16 240 240)"><rect x="232" y="216" width="16" height="76" rx="8" fill="#37474f"/><circle cx="240" cy="192" r="27" fill="#546e7a"/><path d="M218 182 h44 M216 196 h48 M226 168 v48 M240 165 v54 M254 168 v48" stroke="#90a4ae" stroke-width="3"/><rect x="228" y="212" width="24" height="10" rx="5" fill="#ffc800"/></g>`;
      case 'guitarra': return `<g transform="rotate(-28 240 252)"><path d="M214 238 Q202 282 232 292 Q268 300 272 262 Q274 232 248 226 Q228 222 214 238Z" fill="#e53935"/><circle cx="242" cy="258" r="12" fill="#fff"/><rect x="236" y="168" width="12" height="66" rx="5" fill="#5d3a1a"/><rect x="230" y="150" width="24" height="24" rx="6" fill="#37474f"/><circle cx="252" cy="282" r="5" fill="#ffc800"/></g>`;
      case 'xilofone': return `<g transform="rotate(-8 240 258)"><rect x="202" y="222" width="76" height="14" rx="7" fill="#ff6b6b"/><rect x="206" y="240" width="68" height="14" rx="7" fill="#ffc800"/><rect x="210" y="258" width="60" height="14" rx="7" fill="#58cc02"/><rect x="214" y="276" width="52" height="14" rx="7" fill="#1cb0f6"/><path d="M222 222 L196 176 M258 222 L282 178" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round"/><circle cx="194" cy="172" r="10" fill="#ff4b8a"/><circle cx="284" cy="174" r="10" fill="#a560e8"/></g>`;
      case 'tambor': return `<g><ellipse cx="240" cy="238" rx="42" ry="15" fill="#fff"/><path d="M198 238 L198 288 Q240 304 282 288 L282 238 Q240 254 198 238Z" fill="#e53935"/><path d="M198 254 L240 286 L282 254 M198 286 L240 254 L282 286" stroke="#ffc800" stroke-width="5" fill="none"/><path d="M222 226 L196 182 M258 226 L284 182" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round"/><circle cx="194" cy="178" r="9" fill="#ffc800"/><circle cx="286" cy="178" r="9" fill="#ffc800"/></g>`;
      default: return '';
    }
  }

  function renderCharacterSvg(rawCharacter, { label = '' } = {}) {
    const character = normalizeCharacter(rawCharacter);
    const animal = ANIMAL_BY_ID[character.animal];
    const armColor = animal.id === 'panda' ? animal.dark : animal.body;
    const legColor = animal.id === 'panda' ? animal.dark : animal.dark;
    const helmet = character.outfit === 'astronauta'
      ? `<circle cx="150" cy="116" r="82" fill="#b3e5fc" opacity=".28" stroke="#e1f5fe" stroke-width="7"/><ellipse cx="116" cy="76" rx="26" ry="13" fill="#fff" opacity=".55" transform="rotate(-24 116 76)"/>`
      : '';
    const dinoHood = character.outfit === 'dinossauro'
      ? `<path d="M118 62 l10-22 10 20 M142 54 l10-24 10 24 M166 62 l10-20 8 22" fill="#43a047"/>`
      : '';
    return `<svg class="khan-char-svg" viewBox="0 0 300 360" role="img" aria-label="${label || `Personagem ${animal.label}`}" data-animal="${character.animal}" data-outfit="${character.outfit}" data-hat="${character.hat || ''}" data-accessory="${character.accessory || ''}" data-background="${character.background}">
      ${BACKGROUNDS[character.background] || BACKGROUNDS[DEFAULT_CHARACTER.background]}
      ${outfitBack(character.outfit)}
      ${tail(animal)}
      <rect x="118" y="282" width="24" height="38" rx="11" fill="${legColor}"/>
      <rect x="158" y="282" width="24" height="38" rx="11" fill="${legColor}"/>
      <ellipse cx="126" cy="324" rx="24" ry="11" fill="${INK}"/>
      <ellipse cx="176" cy="324" rx="24" ry="11" fill="${INK}"/>
      <path d="M96 196 Q96 292 150 296 Q204 292 204 196 Q204 168 150 166 Q96 168 96 196Z" fill="${animal.body}"/>
      <path d="M100 202 Q64 226 62 262 Q62 276 76 274 Q96 256 106 226Z" fill="${armColor}"/>
      <path d="M200 202 Q232 220 236 248 Q238 262 224 262 Q204 246 194 222Z" fill="${armColor}"/>
      ${outfitFront(character.outfit)}
      ${dinoHood}
      ${head(animal)}
      ${helmet}
      ${hatLayer(character.hat, animal)}
      ${accessoryLayer(character.accessory)}
    </svg>`;
  }

  window.KhanCharacterArt = {
    ANIMALS,
    ANIMAL_BY_ID,
    DEFAULT_CHARACTER,
    BACKGROUNDS: Object.keys(BACKGROUNDS),
    normalizeCharacter,
    renderCharacterSvg
  };
})();
