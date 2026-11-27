// 夸克网盘个人资源接口 —— FongMi 影视 QuickJS Spider（TV 开放接口版）
// 首次进入站点会弹出登录二维码，用手机夸克App扫码即可；之后自动用 refresh_token 续期。
// 播放走夸克TV端 302 直链（SVIP 满速、支持 4K）。
import {Spider, net, local} from "catvod";

const TV_API = "https://open-api-drive.quark.cn";
const CODE_API = "http://api.extscreen.com/quarkdrive";
const CODE_API_SSL = "https://api.extscreen.com/quarkdrive";
const CLIENT_ID = "d3194e61504e493eb6222857bccfed94";
const SIGN_KEY = "kw2dvtd7p4t3pjl2d9ed9yc8yej8kw2d";
const APP_VER = "1.5.6";
const CHANNEL = "CP";
const TV_UA = "Mozilla/5.0 (Linux; U; Android 13; zh-cn; M2004J7AC Build/UKQ1.231108.001) AppleWebKit/533.1 (KHTML, like Gecko) Mobile Safari/533.1";
const videoExt = ["mp4", "mkv", "avi", "mov", "wmv", "flv", "ts", "m2ts", "mts", "m2v", "asf", "tp", "trp", "m4v", "webm", "rmvb", "rm", "mpg", "mpeg", "3gp", "vob", "f4v", "iso", "divx", "ogm", "dat"];

const MEM = {};

function lsGet(k) {
    try {
        const v = local.get(k);
        if (v) return v;
    } catch (err) {
    }
    return MEM[k] || "";
}

function lsSet(k, v) {
    MEM[k] = v;
    try {
        local.set(k, v);
    } catch (err) {
    }
}

function lsDel(k) {
    delete MEM[k];
    try {
        local.delete(k);
    } catch (err) {
    }
}

/* ---------- md5 ---------- */
function md5hex(str) {
    function safeAdd(x, y) {
        const lsw = (x & 0xFFFF) + (y & 0xFFFF);
        const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
        return (msw << 16) | (lsw & 0xFFFF);
    }
    function rol(num, cnt) {
        return (num << cnt) | (num >>> (32 - cnt));
    }
    function cmn(q, a, b, x, s, t) {
        return safeAdd(rol(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b);
    }
    function ff(a, b, c, d, x, s, t) {
        return cmn((b & c) | (~b & d), a, b, x, s, t);
    }
    function gg(a, b, c, d, x, s, t) {
        return cmn((b & d) | (c & ~d), a, b, x, s, t);
    }
    function hh(a, b, c, d, x, s, t) {
        return cmn(b ^ c ^ d, a, b, x, s, t);
    }
    function ii(a, b, c, d, x, s, t) {
        return cmn(c ^ (b | ~d), a, b, x, s, t);
    }
    function rstr2binl(s) {
        const out = [];
        for (let i = 0; i < s.length * 8; i += 8) {
            out[i >> 5] |= (s.charCodeAt(i / 8) & 0xFF) << (i % 32);
        }
        return out;
    }
    function binlMD5(x, len) {
        x[len >> 5] |= 0x80 << (len % 32);
        x[(((len + 64) >>> 9) << 4) + 14] = len;
        let a = 1732584193;
        let b = -271733879;
        let c = -1732584194;
        let d = 271733878;
        for (let i = 0; i < x.length; i += 16) {
            const oa = a, ob = b, oc = c, od = d;
            a = ff(a, b, c, d, x[i], 7, -680876936);
            d = ff(d, a, b, c, x[i + 1], 12, -389564586);
            c = ff(c, d, a, b, x[i + 2], 17, 606105819);
            b = ff(b, c, d, a, x[i + 3], 22, -1044525330);
            a = ff(a, b, c, d, x[i + 4], 7, -176418897);
            d = ff(d, a, b, c, x[i + 5], 12, 1200080426);
            c = ff(c, d, a, b, x[i + 6], 17, -1473231341);
            b = ff(b, c, d, a, x[i + 7], 22, -45705983);
            a = ff(a, b, c, d, x[i + 8], 7, 1770035416);
            d = ff(d, a, b, c, x[i + 9], 12, -1958414417);
            c = ff(c, d, a, b, x[i + 10], 17, -42063);
            b = ff(b, c, d, a, x[i + 11], 22, -1990404162);
            a = ff(a, b, c, d, x[i + 12], 7, 1804603682);
            d = ff(d, a, b, c, x[i + 13], 12, -40341101);
            c = ff(c, d, a, b, x[i + 14], 17, -1502002290);
            b = ff(b, c, d, a, x[i + 15], 22, 1236535329);
            a = gg(a, b, c, d, x[i + 1], 5, -165796510);
            d = gg(d, a, b, c, x[i + 6], 9, -1069501632);
            c = gg(c, d, a, b, x[i + 11], 14, 643717713);
            b = gg(b, c, d, a, x[i], 20, -373897302);
            a = gg(a, b, c, d, x[i + 5], 5, -701558691);
            d = gg(d, a, b, c, x[i + 10], 9, 38016083);
            c = gg(c, d, a, b, x[i + 15], 14, -660478335);
            b = gg(b, c, d, a, x[i + 4], 20, -405537848);
            a = gg(a, b, c, d, x[i + 9], 5, 568446438);
            d = gg(d, a, b, c, x[i + 14], 9, -1019803690);
            c = gg(c, d, a, b, x[i + 3], 14, -187363961);
            b = gg(b, c, d, a, x[i + 8], 20, 1163531501);
            a = gg(a, b, c, d, x[i + 13], 5, -1444681467);
            d = gg(d, a, b, c, x[i + 2], 9, -51403784);
            c = gg(c, d, a, b, x[i + 7], 14, 1735328473);
            b = gg(b, c, d, a, x[i + 12], 20, -1926607734);
            a = hh(a, b, c, d, x[i + 5], 4, -378558);
            d = hh(d, a, b, c, x[i + 8], 11, -2022574463);
            c = hh(c, d, a, b, x[i + 11], 16, 1839030562);
            b = hh(b, c, d, a, x[i + 14], 23, -35309556);
            a = hh(a, b, c, d, x[i + 1], 4, -1530992060);
            d = hh(d, a, b, c, x[i + 4], 11, 1272893353);
            c = hh(c, d, a, b, x[i + 7], 16, -155497632);
            b = hh(b, c, d, a, x[i + 10], 23, -1094730640);
            a = hh(a, b, c, d, x[i + 13], 4, 681279174);
            d = hh(d, a, b, c, x[i], 11, -358537222);
            c = hh(c, d, a, b, x[i + 3], 16, -722521979);
            b = hh(b, c, d, a, x[i + 6], 23, 76029189);
            a = hh(a, b, c, d, x[i + 9], 4, -640364487);
            d = hh(d, a, b, c, x[i + 12], 11, -421815835);
            c = hh(c, d, a, b, x[i + 15], 16, 530742520);
            b = hh(b, c, d, a, x[i + 2], 23, -995338651);
            a = ii(a, b, c, d, x[i], 6, -198630844);
            d = ii(d, a, b, c, x[i + 7], 10, 1126891415);
            c = ii(c, d, a, b, x[i + 14], 15, -1416354905);
            b = ii(b, c, d, a, x[i + 5], 21, -57434055);
            a = ii(a, b, c, d, x[i + 12], 6, 1700485571);
            d = ii(d, a, b, c, x[i + 3], 10, -1894986606);
            c = ii(c, d, a, b, x[i + 10], 15, -1051523);
            b = ii(b, c, d, a, x[i + 1], 21, -2054922799);
            a = ii(a, b, c, d, x[i + 8], 6, 1873313359);
            d = ii(d, a, b, c, x[i + 15], 10, -30611744);
            c = ii(c, d, a, b, x[i + 6], 15, -1560198380);
            b = ii(b, c, d, a, x[i + 13], 21, 1309151649);
            a = ii(a, b, c, d, x[i + 4], 6, -145523070);
            d = ii(d, a, b, c, x[i + 11], 10, -1120210379);
            c = ii(c, d, a, b, x[i + 2], 15, 718787259);
            b = ii(b, c, d, a, x[i + 9], 21, -343485551);
            a = safeAdd(a, oa);
            b = safeAdd(b, ob);
            c = safeAdd(c, oc);
            d = safeAdd(d, od);
        }
        return [a, b, c, d];
    }
    function utf8(s) {
        return unescape(encodeURIComponent(s));
    }
    const r = binlMD5(rstr2binl(utf8(str)), utf8(str).length * 8);
    const chr = "0123456789abcdef";
    let out = "";
    for (let i = 0; i < 16; i++) {
        const b = (r[i >> 2] >>> ((i % 4) * 8)) & 0xFF;
        out += chr.charAt(b >> 4) + chr.charAt(b & 0x0F);
    }
    return out;
}

/* ---------- sha256 ---------- */
function sha256hex(str) {
    function rotr(x, n) {
        return (x >>> n) | (x << (32 - n));
    }
    function toBytes(s) {
        const out = [];
        for (let i = 0; i < s.length; i++) {
            let c = s.charCodeAt(i);
            if (c < 0x80) {
                out.push(c);
            } else if (c < 0x800) {
                out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
            } else {
                out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
            }
        }
        return out;
    }
    const K = [];
    const H = [];
    let n = 0;
    let c = 2;
    while (n < 64) {
        let isPrime = true;
        for (let d = 2; d * d <= c; d++) if (c % d === 0) {
            isPrime = false;
            break;
        }
        if (isPrime) {
            if (n < 8) H[n] = (Math.pow(c, 1 / 2) * 4294967296) | 0;
            K[n] = (Math.pow(c, 1 / 3) * 4294967296) | 0;
            n++;
        }
        c++;
    }
    const msg = toBytes(str);
    const bitLen = msg.length * 8;
    msg.push(0x80);
    while (msg.length % 64 !== 56) msg.push(0);
    msg.push(0, 0, 0, 0);
    msg.push((bitLen >>> 24) & 0xFF, (bitLen >>> 16) & 0xFF, (bitLen >>> 8) & 0xFF, bitLen & 0xFF);
    const state = H;
    for (let off = 0; off < msg.length; off += 64) {
        const w = [];
        for (let i = 0; i < 16; i++) {
            w[i] = (((msg[off + i * 4] << 24) >>> 0) | (msg[off + i * 4 + 1] << 16) | (msg[off + i * 4 + 2] << 8) | msg[off + i * 4 + 3]) >>> 0;
        }
        for (let i = 16; i < 64; i++) {
            const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
            const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
        }
        let a = state[0], b = state[1], cc = state[2], d = state[3];
        let e = state[4], f = state[5], g = state[6], h = state[7];
        for (let i = 0; i < 64; i++) {
            const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
            const ch = (e & f) ^ (~e & g);
            const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
            const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
            const maj = (a & b) ^ (a & cc) ^ (b & cc);
            const t2 = (S0 + maj) >>> 0;
            h = g;
            g = f;
            f = e;
            e = (d + t1) >>> 0;
            d = cc;
            cc = b;
            b = a;
            a = (t1 + t2) >>> 0;
        }
        state[0] = (state[0] + a) >>> 0;
        state[1] = (state[1] + b) >>> 0;
        state[2] = (state[2] + cc) >>> 0;
        state[3] = (state[3] + d) >>> 0;
        state[4] = (state[4] + e) >>> 0;
        state[5] = (state[5] + f) >>> 0;
        state[6] = (state[6] + g) >>> 0;
        state[7] = (state[7] + h) >>> 0;
    }
    let out = "";
    for (let i = 0; i < 8; i++) {
        out += ("0000000" + (state[i] >>> 0).toString(16)).slice(-8);
    }
    return out;
}

export default class extends Spider {

    constructor() {
        super();
        this.cfg = { pic: "" };
    }

    async init(ext) {
        try {
            const e = JSON.parse(ext || "{}");
            if (e.pic) this.cfg.pic = e.pic;
        } catch (err) {
        }
    }

    deviceId() {
        let d = lsGet("qtv_device");
        if (!d) {
            d = md5hex(Date.now().toString() + Math.random().toString());
            lsSet("qtv_device", d);
        }
        return d;
    }

    sign(method, path) {
        const ts = Date.now().toString();
        return {
            ts: ts,
            reqId: md5hex(this.deviceId() + ts),
            token: sha256hex(method + "&" + path + "&" + ts + "&" + SIGN_KEY)
        };
    }

    qs(obj) {
        const ks = Object.keys(obj);
        const parts = [];
        for (let i = 0; i < ks.length; i++) {
            parts.push(encodeURIComponent(ks[i]) + "=" + encodeURIComponent(obj[ks[i]] === undefined ? "" : obj[ks[i]]));
        }
        return parts.join("&");
    }

    commonParams(s) {
        return {
            req_id: s.reqId,
            access_token: lsGet("qtv_access"),
            app_ver: APP_VER,
            device_id: this.deviceId(),
            device_brand: "Xiaomi",
            platform: "tv",
            device_name: "M2004J7AC",
            device_model: "M2004J7AC",
            build_device: "M2004J7AC",
            build_product: "M2004J7AC",
            device_gpu: "Adreno (TM) 550",
            activity_rect: "{}",
            channel: CHANNEL
        };
    }

    parseJson(res) {
        let j;
        try {
            j = JSON.parse(res.content);
        } catch (err) {
            throw new Error("夸克TV接口返回异常（HTTP " + res.code + "）");
        }
        return j;
    }

    async rawGet(path, extra, withCommon) {
        const s = this.sign("GET", path);
        const params = withCommon ? this.commonParams(s) : {};
        if (extra) {
            const ks = Object.keys(extra);
            for (let i = 0; i < ks.length; i++) params[ks[i]] = extra[ks[i]];
        }
        const res = await net.req(TV_API + path + "?" + this.qs(params), {
            headers: {
                "Accept": "application/json, text/plain, */*",
                "User-Agent": TV_UA,
                "x-pan-tm": s.ts,
                "x-pan-token": s.token,
                "x-pan-client-id": CLIENT_ID
            }
        });
        return this.parseJson(res);
    }

    async trialPost(url, body) {
        try {
            const res = await net.req(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "User-Agent": TV_UA
                },
                body: JSON.stringify(body)
            });
            try {
                return JSON.parse(res.content);
            } catch (err) {
                return { __err: "返回内容无法解析（HTTP " + res.code + "）" };
            }
        } catch (err) {
            return { __err: "网络请求失败：" + ((err && err.message) ? err.message : url) };
        }
    }

    tokenBody(codeOrRefresh, isRefresh) {
        const body = {
            req_id: md5hex(this.deviceId() + Date.now()),
            app_ver: APP_VER,
            device_id: this.deviceId(),
            device_brand: "Xiaomi",
            platform: "tv",
            device_name: "M2004J7AC",
            device_model: "M2004J7AC",
            build_device: "M2004J7AC",
            build_product: "M2004J7AC",
            device_gpu: "Adreno (TM) 550",
            activity_rect: "{}",
            channel: CHANNEL
        };
        if (isRefresh) body.refresh_token = codeOrRefresh;
        else body.code = codeOrRefresh;
        return body;
    }

    async exchange(what, isRefresh) {
        const body = this.tokenBody(what, isRefresh);
        const bases = [CODE_API_SSL, CODE_API];
        let last = "获取访问令牌失败";
        for (let i = 0; i < bases.length; i++) {
            const j = await this.trialPost(bases[i] + "/token", body);
            if (j && j.__err) {
                last = j.__err;
                continue;
            }
            if (j && j.code === 200 && j.data && j.data.access_token) {
                lsSet("qtv_access", j.data.access_token);
                if (j.data.refresh_token) lsSet("qtv_refresh", j.data.refresh_token);
                return;
            }
            if (j && j.data && j.data.error_info) {
                last = j.data.error_info;
            } else if (j && j.message) {
                last = j.message;
            }
        }
        throw new Error(last);
    }

    async refreshAccess() {
        const rt = lsGet("qtv_refresh");
        if (!rt) throw new Error("未登录");
        await this.exchange(rt, true);
    }

    async apiCall(path, params) {
        let j = await this.rawGet(path, params, true);
        if (j.errno === 10001) {
            await this.refreshAccess();
            j = await this.rawGet(path, params, true);
        }
        if (j.errno && j.errno !== 0) {
            throw new Error("夸克TV接口错误 errno=" + j.errno + " " + (j.error_info || ""));
        }
        if (j.status && j.status !== 0 && j.status !== 200) {
            throw new Error("夸克TV接口错误 status=" + j.status + " " + (j.error_info || ""));
        }
        return j;
    }

    async sleep(ms) {
        try {
            if (net.sleep) {
                await net.sleep(ms);
                return;
            }
        } catch (err) {
        }
        await new Promise(resolve => setTimeout(resolve, ms));
    }

    async fetchCode() {
        const qt = lsGet("qtv_query_token");
        if (!qt) return "";
        for (let i = 0; i < 15; i++) {
            try {
                const j = await this.rawGet("/oauth/code", {
                    client_id: CLIENT_ID,
                    scope: "netdisk",
                    query_token: qt
                }, true);
                if (j && j.code) return j.code;
            } catch (err) {
            }
            await this.sleep(1500);
        }
        return "";
    }

    async qrLogin() {
        const j = await this.rawGet("/oauth/authorize", {
            auth_type: "code",
            client_id: CLIENT_ID,
            scope: "netdisk",
            qrcode: "1",
            qr_width: "460",
            qr_height: "460"
        }, true);
        const qr = j.qr_data || "";
        if (j.query_token) lsSet("qtv_query_token", j.query_token);
        let done = false;
        try {
            await this.dialog({
                title: "夸克网盘登录",
                message: "请用手机上的【夸克App】扫这个二维码，确认登录后点下面按钮",
                image: qr ? "data:image/png;base64," + qr : "",
                buttons: [
                    { id: "ok", label: "我已扫码" },
                    { id: "no", label: "取消" }
                ],
                cancelable: true
            }, async ({ button }) => {
                if (button !== "ok") return;
                try {
                    const code = await this.fetchCode();
                    if (!code) return { message: "22秒内没收到登录确认：多半是二维码过期，或你扫的是旧截图。请退出站点重新进入拿新码，截图后2分钟内扫码确认再点按钮", close: false };
                    await this.exchange(code, false);
                    done = true;
                    return { close: true, message: "登录成功" };
                } catch (err) {
                    return { message: "登录失败：" + (err && err.message ? err.message : err), close: false };
                }
            });
        } catch (err) {
        }
        return done || !!lsGet("qtv_refresh");
    }

    async ensureLogin() {
        if (lsGet("qtv_refresh")) {
            try {
                await this.refreshAccess();
                return;
            } catch (err) {
                lsDel("qtv_refresh");
                lsDel("qtv_access");
            }
        }
        const ok = await this.qrLogin();
        if (!ok) throw new Error("还没有登录夸克网盘：请重新进入站点，用夸克App扫码登录");
    }

    isFolder(f) {
        return f && (f.isdir === 1 || f.isdir === "1" || f.file_type === "folder");
    }

    isVideo(f) {
        if (!f || this.isFolder(f)) return false;
        if (f.file_type === "video") return true;
        const ext = (f.filename || "").split(".").pop().toLowerCase();
        return videoExt.indexOf(ext) >= 0;
    }

    sizeStr(size) {
        if (!size) return "";
        const units = ["B", "KB", "MB", "GB", "TB"];
        let i = 0;
        while (size >= 1024 && i < units.length - 1) {
            size = size / 1024;
            i++;
        }
        return size.toFixed(i === 0 ? 0 : 1) + units[i];
    }

    timeStr(t) {
        if (!t) return "";
        try {
            const d = new Date(t);
            const pad = n => (n < 10 ? "0" + n : "" + n);
            return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
        } catch (err) {
            return "";
        }
    }

    async tvList(parent, pageIndex) {
        const j = await this.apiCall("/file", {
            method: "list",
            parent_fid: parent,
            order_by: "3",
            desc: "1",
            category: "",
            source: "",
            ex_source: "",
            list_all: "0",
            page_size: "100",
            page_index: String(pageIndex || 0)
        });
        const data = j.data || {};
        return { files: data.files || [], total: data.total_count || 0 };
    }

    async tvLink(fid) {
        const j = await this.apiCall("/file", {
            method: "download",
            group_by: "source",
            fid: fid,
            resolution: "low,normal,high,super,2k,4k",
            support: "dolby_vision"
        });
        const data = j.data || {};
        return data.download_url || "";
    }

    vod(f) {
        MEM["nm:" + f.fid] = f.filename;
        let remark = this.sizeStr(f.size);
        const t = this.timeStr(f.updated_at || f.created_at);
        if (t) remark = remark ? remark + " · " + t : t;
        return {
            vod_id: f.fid,
            vod_name: f.filename,
            vod_pic: f.thumbnail_url || this.cfg.pic || "",
            vod_remarks: remark,
            type_name: "视频",
            vod_play_from: "夸克TV",
            vod_play_url: f.filename + "$" + f.fid
        };
    }

    folderVod(f) {
        MEM["nm:" + f.fid] = f.filename;
        return {
            vod_id: "dir:" + f.fid,
            vod_name: f.filename,
            vod_pic: this.cfg.pic || "",
            vod_remarks: "📁 文件夹",
            type_name: "文件夹",
            vod_play_from: "夸克TV",
            vod_play_url: f.filename + "$dir:" + f.fid
        };
    }

    dirFilter(cur, files) {
        const value = [];
        let parent = "";
        for (const f of files) {
            if (f.parent_fid && !parent) parent = f.parent_fid;
            if (this.isFolder(f)) value.push({ n: f.filename, v: f.fid });
        }
        const out = [];
        if (cur !== "0") {
            out.push({ n: "🏠 根目录", v: "0" });
            if (parent && parent !== "0") out.push({ n: "⬆️ 上级目录", v: parent });
        }
        for (let i = 0; i < value.length; i++) out.push(value[i]);
        return { key: "dir", name: "目录", init: "", value: out };
    }

    async homeContent(filter) {
        try {
            await this.ensureLogin();
            const res = await this.tvList("0", 0);
            const folders = [];
            const vods = [];
            for (const f of res.files) {
                if (this.isFolder(f)) folders.push({ type_id: f.fid, type_name: f.filename });
                else if (this.isVideo(f)) vods.push(this.vod(f));
            }
            return { class: folders, list: vods };
        } catch (err) {
            return { class: [], list: [], msg: String(err && err.message ? err.message : err) };
        }
    }

    async categoryContent(tid, pg, filter, extend) {
        try {
            const cur = (extend && extend.dir) ? extend.dir : (tid || "0");
            const page = parseInt(pg || "1", 10) || 1;
            const res = await this.tvList(cur, page - 1);
            const vods = [];
            for (const f of res.files) {
                if (this.isVideo(f)) vods.push(this.vod(f));
                else if (this.isFolder(f)) vods.push(this.folderVod(f));
            }
            const out = {
                list: vods,
                page: page,
                pagecount: res.files.length >= 100 ? page + 1 : page,
                limit: 100,
                total: res.total
            };
            if (filter) out.filters = { [cur]: this.dirFilter(cur, res.files) };
            return out;
        } catch (err) {
            return { list: [], page: 1, pagecount: 1, msg: String(err && err.message ? err.message : err) };
        }
    }

    async fileDetail(id) {
        const name = MEM["nm:" + id] || "";
        return {
            vod_id: id,
            vod_name: name || "夸克网盘视频",
            vod_pic: this.cfg.pic || "",
            type_name: "视频",
            vod_play_from: "夸克TV",
            vod_play_url: (name || "播放") + "$" + id
        };
    }

    async folderDetail(fid) {
        const name = MEM["nm:" + fid] || "文件夹";
        const res = await this.tvList(fid, 0);
        const eps = [];
        let videoCount = 0;
        for (const f of res.files) {
            if (this.isVideo(f)) {
                eps.push(f.filename + "$" + f.fid);
                videoCount++;
            } else if (this.isFolder(f)) {
                eps.push("📁 " + f.filename + "$dir:" + f.fid);
            }
        }
        return {
            vod_id: "dir:" + fid,
            vod_name: name,
            vod_pic: this.cfg.pic || "",
            type_name: "文件夹",
            vod_remarks: videoCount + " 个视频",
            vod_play_from: "本文件夹",
            vod_play_url: eps.join("#")
        };
    }

    async detailContent(ids) {
        const list = [];
        for (const id of ids) {
            if (id.indexOf("dir:") === 0) list.push(await this.folderDetail(id.slice(4)));
            else list.push(await this.fileDetail(id));
        }
        return { list };
    }

    async playerContent(flag, id, vipFlags) {
        if (id.indexOf("dir:") === 0) {
            throw new Error("这一项还是文件夹：请返回列表，用「目录」筛选进入更深层");
        }
        const url = await this.tvLink(id);
        if (!url) throw new Error("未获取到播放地址");
        return {
            parse: 0,
            url: url,
            header: {
                "User-Agent": TV_UA
            }
        };
    }

    async searchContent(key, quick, pg) {
        return { list: [], msg: "夸克TV接口不支持全盘搜索，请用「目录」筛选浏览" };
    }
}
