class Go {
    constructor(sz = 19, komi = 6.5) {
        this.sz = sz;
        this.komi = komi;
        this.clear();
    }

    clear() {
        this.board = Array(this.sz * this.sz).fill(null);
        this.hist = new Set([JSON.stringify(this.board)]);
        this.caps = { B: 0, W: 0 };
        this.turn = 'B';
        this.passes = 0;
        this.done = false;
        return this;
    }

    _idx(c) {
        if (!c || c === 'pass') return null;
        const x = c.toLowerCase().charCodeAt(0) - 97;
        const y = parseInt(c.slice(1)) - 1;
        if (x < 0 || x >= this.sz || y < 0 || y >= this.sz) return null;
        return y * this.sz + x;
    }

    _adj(i) {
        const res = [];
        const x = i % this.sz;
        const y = Math.floor(i / this.sz);
        if (y > 0) res.push(i - this.sz);
        if (y < this.sz - 1) res.push(i + this.sz);
        if (x > 0) res.push(i - 1);
        if (x < this.sz - 1) res.push(i + 1);
        return res;
    }

    libs(i, b, col, vis = new Set()) {
        if (vis.has(i)) return new Set();
        vis.add(i);
        const l = new Set();
        for (const n of this._adj(i)) {
            if (!b[n]) l.add(n);
            else if (b[n] === col) {
                this.libs(n, b, col, vis).forEach(p => l.add(p));
            }
        }
        return l;
    }

    group(i, b, col, vis = new Set()) {
        vis.add(i);
        for (const n of this._adj(i)) {
            if (b[n] === col && !vis.has(n)) this.group(n, b, col, vis);
        }
        return vis;
    }

    get(sq) {
        const i = this._idx(sq);
        return i !== null ? this.board[i] : null;
    }

    move(sq) {
        if (this.done) return null;
        if (sq === 'pass') return this._pass();
        const i = this._idx(sq);
        if (i === null || this.board[i]) return null;

        const col = this.turn;
        const opp = col === 'B' ? 'W' : 'B';
        let nb = [...this.board];
        nb[i] = col;
        let c = 0;

        for (const n of this._adj(i)) {
            if (nb[n] === opp && this.libs(n, nb, opp).size === 0) {
                const g = this.group(n, nb, opp);
                g.forEach(p => { nb[p] = null; c++; });
            }
        }

        if (this.libs(i, nb, col).size === 0) return null;

        const h = JSON.stringify(nb);
        if (this.hist.has(h)) return null;

        this.board = nb;
        this.hist.add(h);
        this.caps[col] += c;
        this.turn = opp;
        this.passes = 0;
        return { col, sq, caps: c, board: [...this.board] };
    }

    _pass() {
        this.passes++;
        if (this.passes >= 2) this.done = true;
        const col = this.turn;
        this.turn = col === 'B' ? 'W' : 'B';
        return { col, sq: 'pass', caps: 0, done: this.done };
    }

    ascii() {
        const letters = Array.from({length: this.sz}, (_, i) => String.fromCharCode(97 + i)).join(' ');
        let res = '   ' + letters + '\n';
        for (let r = this.sz - 1; r >= 0; r--) {
            res += (r + 1).toString().padStart(2, ' ') + ' ';
            for (let c = 0; c < this.sz; c++) {
                res += (this.board[r * this.sz + c] || '.') + ' ';
            }
            res += (r + 1).toString().padStart(2, ' ') + '\n';
        }
        return res + '   ' + letters;
    }

    score() {
        const s = { B: this.caps.B, W: this.caps.W + this.komi };
        const vis = new Set();
        for (let i = 0; i < this.board.length; i++) {
            if (this.board[i] || vis.has(i)) continue;
            const area = new Set(), borders = new Set(), q = [i];
            vis.add(i);
            while (q.length) {
                const curr = q.shift();
                area.add(curr);
                for (const n of this._adj(curr)) {
                    if (!this.board[n] && !vis.has(n)) { vis.add(n); q.push(n); }
                    else if (this.board[n]) borders.add(this.board[n]);
                }
            }
            if (borders.size === 1) s[[...borders][0]] += area.size;
        }
        return s;
    }
}
module.exports = { Go };