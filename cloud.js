/* ============================================================
   闲淘二手 · 云端共享配置 + 数据接口（Supabase）

   只改下面两个字符串，全站就能"所有人的发布互相可见"：
   1) 去 https://supabase.com 注册 → New project
   2) 左侧 Project Settings → API，复制 Project URL 和 anon public key
   3) 粘到下面两行引号里，保存，重新打开 index.html 即可

   没填（留空）时网站照常运行，但数据只存在本机浏览器里。
   ============================================================ */

var SUPABASE_URL = "https://barbjnsuafxoautumomp.supabase.co";
var SUPABASE_KEY = "sb_publishable_xVCw6qy_zlz0euQlEWYfkQ_VntK2SFa";

(function () {
  function ready() {
    return !!(SUPABASE_URL && SUPABASE_KEY);
  }

  function headers(extra) {
    var h = {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json"
    };
    /* 老式 anon JWT 需要再带一个 Bearer；新版 sb_publishable_ 密钥只用 apikey 头 */
    if (/^eyJ/.test(SUPABASE_KEY)) h.Authorization = "Bearer " + SUPABASE_KEY;
    for (var k in extra) {
      if (Object.prototype.hasOwnProperty.call(extra, k)) h[k] = extra[k];
    }
    return h;
  }

  function api(path, opt) {
    return fetch(SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/" + path, opt).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          throw new Error("HTTP " + r.status + " " + t);
        });
      }
      if (r.status === 204) return null;
      return r.json();
    });
  }

  window.Cloud = {
    enabled: ready,

    /* 读全部在售商品，按时间倒序 */
    listPosts: function () {
      if (!ready()) return Promise.resolve([]);
      return api("posts?select=*&order=created_at.desc&limit=100", {
        method: "GET",
        headers: headers()
      }).then(function (rows) {
        return rows || [];
      });
    },

    /* 发布一条 */
    addPost: function (p) {
      if (!ready()) return Promise.resolve(null);
      return api("posts", {
        method: "POST",
        headers: headers({ Prefer: "return=representation" }),
        body: JSON.stringify([
          {
            uid: p.uid || "",
            nick: p.nick || "",
            title: p.title,
            price: Number(p.price) || 0,
            orig_price: Number(p.origPrice) || 0,
            cat: p.cat || "生活",
            cond: p.cond || "九成新",
            descr: p.desc || "",
            contact: p.contact || "",
            img: p.img || ""
          }
        ])
      }).then(function (rows) {
        return rows && rows[0];
      });
    },

    /* 删除一条（暂时没接 UI，留着备用） */
    delPost: function (id) {
      if (!ready()) return Promise.resolve(null);
      return api("posts?id=eq." + encodeURIComponent(id), {
        method: "DELETE",
        headers: headers()
      });
    }
  };
})();
