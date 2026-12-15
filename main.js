/* ============================================================
   闲淘二手 · 全站脚本
   页面通过 <body data-page="home|detail|publish|admin"> 区分逻辑
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 1. 本地存储 ---------- */
  var LS = (function () {
    var ok = true;
    try {
      window.localStorage.setItem("__t", "1");
      window.localStorage.removeItem("__t");
    } catch (e) {
      ok = false;
    }
    var mem = {};
    return {
      get: function (k, def) {
        try {
          var v = ok ? window.localStorage.getItem(k) : mem[k];
          if (v === null || v === undefined) return def;
          return JSON.parse(v);
        } catch (e) {
          return def;
        }
      },
      set: function (k, v) {
        var s = JSON.stringify(v);
        try {
          if (ok) window.localStorage.setItem(k, s);
          else mem[k] = s;
        } catch (e) {
          mem[k] = s;
        }
      },
      del: function (k) {
        try {
          if (ok) window.localStorage.removeItem(k);
        } catch (e) {}
        delete mem[k];
      }
    };
  })();

  var KEY_FAV = "xt_favs";
  var KEY_VIEW = "xt_views";
  var KEY_REVIEWS = "xt_reviews";
  var KEY_POSTED = "xt_posted";
  var KEY_BAL = "xt_balance";
  var KEY_ORDERS = "xt_orders";
  var KEY_USERS = "xt_users";
  var KEY_UID = "xt_uid";
  var KEY_BUYS = "xt_buys";

  /* ---------- 2. 商品数据：4 件商品 × 3 页，顺序不同 ---------- */
  var BASE = {
    b1: {
      name: "罗技 M185 无线鼠标 九成新",
      seller: "小张",
      role: "计算机学院 · 3 号宿舍楼",
      cat: "数码",
      cond: "九成新",
      img: "tupian/1.jpg",
      oldPrice: 79,
      desc:
        "大一买的，用了一个学期，现在换了游戏鼠标就一直放着。\n" +
        "左右键灵敏，滚轮正常，接收器、电池仓盖都齐全，电池是我自己配的南孚。\n" +
        "外观只有底部有一点正常使用痕迹，正面看不出磨损。支持当面验货，宿舍楼下就能试。"
    },
    b2: {
      name: "铝合金笔记本支架 可折叠",
      seller: "小李",
      role: "图书馆常驻 · 会计学院",
      cat: "生活",
      cond: "八成新",
      img: "tupian/2.jpg",
      oldPrice: 45,
      desc:
        "六档调节的铝合金支架，15.6 寸的笔记本放上去很稳，散热比平放好不少。\n" +
        "因为换了显示器就闲置了。折叠后大概一本书的厚度，可以直接塞进书包。\n" +
        "表面有几道轻微划痕，不影响使用。图书馆或者二食堂门口都能面交。"
    },
    b3: {
      name: "QCY 蓝牙耳机 几乎全新",
      seller: "小王",
      role: "4 号宿舍楼 · 电子信息",
      cat: "数码",
      cond: "几乎全新",
      img: "tupian/3.jpg",
      oldPrice: 129,
      desc:
        "买来当备用耳机，结果一直用有线，盒子里躺了两个月。\n" +
        "两只耳机都正常，连接快，续航单次大概四个多小时，充电仓还能再充三次左右。\n" +
        "配件：耳机、充电仓、充电线、原包装盒。可以当面连手机试听。"
    },
    b4: {
      name: "大学计算机教材（C 语言 + 组成原理）",
      seller: "小陈",
      role: "计算机学院 · 大三",
      cat: "教材",
      cond: "有笔记",
      img: "tupian/4.jpg",
      oldPrice: 89,
      desc:
        "两本一起出：C 语言程序设计 + 计算机组成原理。\n" +
        "书上做了重点标记，考点旁边有我自己写的批注，期末复习的时候挺好用。\n" +
        "没有缺页，封面有点卷边。期末想省点书费的同学可以直接拿走。"
    }
  };

  /* 12 条记录：每页 4 条，三页顺序各不同 */
  var ORDER = [
    { id: "p1", ref: "b1", price: 25, views: 126, wants: 8 },
    { id: "p2", ref: "b2", price: 12, views: 88, wants: 5 },
    { id: "p3", ref: "b3", price: 45, views: 203, wants: 12 },
    { id: "p4", ref: "b4", price: 15, views: 64, wants: 3 },
    { id: "p5", ref: "b3", price: 45, views: 311, wants: 19 },
    { id: "p6", ref: "b1", price: 25, views: 97, wants: 6 },
    { id: "p7", ref: "b4", price: 15, views: 142, wants: 11 },
    { id: "p8", ref: "b2", price: 12, views: 53, wants: 2 },
    { id: "p9", ref: "b2", price: 12, views: 176, wants: 9 },
    { id: "p10", ref: "b4", price: 15, views: 39, wants: 1 },
    { id: "p11", ref: "b1", price: 25, views: 88, wants: 4 },
    { id: "p12", ref: "b3", price: 45, views: 121, wants: 7 }
  ];

  var PRODUCTS = ORDER.map(function (o) {
    var b = BASE[o.ref];
    return {
      id: o.id,
      ref: o.ref,
      name: b.name,
      seller: b.seller,
      role: b.role,
      cat: b.cat,
      cond: b.cond,
      img: b.img,
      oldPrice: b.oldPrice,
      desc: b.desc,
      price: o.price,
      views: o.views,
      wants: o.wants
    };
  });

  var PER_PAGE = 4;

  /* ---------- 3.1 云端共享商品（cloud.js 里配好 Supabase 才生效） ---------- */
  var cloudPosts = [];
  var cloudTried = false;

  function cloudOn() {
    return !!(window.Cloud && window.Cloud.enabled());
  }

  /* 数据库一行 → 和 PRODUCTS 同结构，好让首页 / 详情页直接复用 */
  function rowToProduct(r) {
    var price = Number(r.price) || 0;
    return {
      id: "c" + r.id,
      ref: "cloud",
      cid: r.id,
      uid: r.uid || "",
      name: r.title || "未命名闲置",
      seller: r.nick || "同学",
      role: r.uid ? "站内发布 · 面交" : "站内发布 · 面交",
      cat: r.cat || "生活",
      cond: r.cond || "九成新",
      img: r.img || "tupian/no-image.svg",
      oldPrice: Number(r.orig_price) || 0,
      desc: r.descr || "卖家没有填写详细描述。",
      price: price,
      views: 0,
      wants: 0,
      date: (r.created_at || "").slice(0, 10),
      cloud: true
    };
  }

  /* 拉一次云端商品；失败就退回本地，不让页面白屏 */
  function loadCloud(cb) {
    if (!cloudOn()) {
      cb(cloudPosts);
      return;
    }
    window.Cloud.listPosts()
      .then(function (rows) {
        cloudPosts = (rows || []).map(rowToProduct);
        cloudTried = true;
        cb(cloudPosts);
      })
      .catch(function (err) {
        console.warn("云端商品加载失败：", err);
        cloudTried = true;
        toast("云端商品没加载出来，先看本地示例");
        cb(cloudPosts);
      });
  }

  /* 上传前压一下图，别把几 MB 的原图塞进数据库 */
  function compressImg(dataUrl, cb) {
    if (!dataUrl) {
      cb("");
      return;
    }
    var img = new Image();
    img.onload = function () {
      try {
        var max = 900;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(img.width * scale));
        cv.height = Math.max(1, Math.round(img.height * scale));
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL("image/jpeg", 0.72));
      } catch (e) {
        cb(dataUrl);
      }
    };
    img.onerror = function () {
      cb(dataUrl);
    };
    img.src = dataUrl;
  }

  /* ---------- 3. 社区评价默认数据 ---------- */
  var DEFAULT_REVIEWS = [
    {
      id: "r1",
      name: "李同学",
      role: "计算机学院 · 大二",
      stars: 5,
      date: "2026-11-28",
      tag: "无线鼠标",
      text:
        "约在图书馆门口面交，卖家提前把鼠标擦干净了，还带了电池让我当场试。九成新是真的九成新，滚轮一点都不飘。比我预想的靠谱。",
      show: true
    },
    {
      id: "r2",
      name: "王同学",
      role: "会计学院 · 大一",
      stars: 4,
      date: "2026-12-03",
      tag: "计算机教材",
      text:
        "书比描述的新，就是重点画得有点多，不过对我来说反而省了做笔记的功夫。希望以后多上架点复习资料，期末真的很需要。",
      show: true
    }
  ];

  /* ---------- 4. 工具函数 ---------- */
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function param(name) {
    var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
  }
  function money(n) {
    return Number(n).toFixed(0);
  }
  function starsHtml(n) {
    var out = "";
    for (var i = 1; i <= 5; i++) out += i <= n ? "★" : "☆";
    return out;
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 1900);
  }

  /* ---------- 5. 图标 ---------- */
  var ICON = {
    heart:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.4A3.9 3.9 0 0 1 12 7a3.9 3.9 0 0 1 7 3.6c0 5-7 9.4-7 9.4z"/></svg>',
    close:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    up:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    chat:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a7.5 7.5 0 0 1-7.5 7.5H9L5 22v-3.6A7.4 7.4 0 0 1 4 12a8 8 0 0 1 16 0z"/><path d="M9 11h.01M12.5 11h.01M16 11h.01"/></svg>',
    bag:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.2 11a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    clock:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    eye:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    chev:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'
  };

  /* ---------- 6. 收藏 / 浏览记录 ---------- */
  function getFavs() {
    return LS.get(KEY_FAV, []);
  }
  function isFav(ref) {
    return getFavs().indexOf(ref) > -1;
  }
  function toggleFav(ref) {
    var list = getFavs();
    var i = list.indexOf(ref);
    if (i > -1) {
      list.splice(i, 1);
      LS.set(KEY_FAV, list);
      toast("已从收藏移出");
      return false;
    }
    list.unshift(ref);
    LS.set(KEY_FAV, list);
    toast("已加入收藏");
    return true;
  }
  function refProducts(ref) {
    return PRODUCTS.filter(function (p) {
      return p.ref === ref;
    });
  }
  function refInfo(ref) {
    var arr = refProducts(ref);
    return arr.length ? arr[0] : null;
  }

  function getViews() {
    return LS.get(KEY_VIEW, []);
  }
  function pushView(ref) {
    var list = getViews().filter(function (r) {
      return r !== ref;
    });
    list.unshift(ref);
    LS.set(KEY_VIEW, list.slice(0, 8));
  }

  /* ---------- 7. 已发布商品 ---------- */
  function getPosted() {
    return LS.get(KEY_POSTED, []);
  }
  function savePosted(list) {
    LS.set(KEY_POSTED, list);
  }

  /* ---------- 7.1 账号体系（演示用，密码明文存在本地） ---------- */
  /* 后台只认这一个总账号，其它账号一律是普通用户，没有管理权 */
  var OWNER_ACCOUNT = "188619046";
  var OWNER_PWD = "1";

  var DEFAULT_USERS = [
    { uid: "u_admin", account: OWNER_ACCOUNT, pwd: OWNER_PWD, nick: "站长", role: "管理员", balance: 0, created: "2026-11-20", state: "正常" },
    { uid: "u_zhang", account: "zhang", pwd: "123456", nick: "张同学", role: "普通用户", balance: 100, created: "2026-11-26", state: "正常" },
    { uid: "u_li", account: "li", pwd: "123456", nick: "李同学", role: "普通用户", balance: 38, created: "2026-12-02", state: "正常" }
  ];

  function getUsers() {
    var list = LS.get(KEY_USERS, null);
    if (!list || !list.length) {
      list = DEFAULT_USERS.map(function (u) {
        return {
          uid: u.uid,
          account: u.account,
          pwd: u.pwd,
          nick: u.nick,
          role: u.role,
          balance: u.balance,
          created: u.created,
          state: u.state
        };
      });
      /* 老版本的单一余额，迁到第一个普通账号上 */
      var legacy = Number(LS.get(KEY_BAL, 0));
      if (legacy > 0 && list[1]) {
        list[1].balance = Math.round((Number(list[1].balance) + legacy) * 100) / 100;
        LS.del(KEY_BAL);
      }
      saveUsers(list);
    }
    normalizeOwner(list);
    return list;
  }

  /* 保证全站只有一个管理员：账号 188619046 / 密码 1，其余一律降为普通用户 */
  function normalizeOwner(list) {
    var changed = false;
    var owner = null;
    list.forEach(function (u) {
      if (u.role === "管理员" && !owner) {
        owner = u;
      } else if (u.role === "管理员") {
        u.role = "普通用户";
        changed = true;
      }
    });
    if (!owner) {
      owner = {
        uid: "u_admin",
        account: OWNER_ACCOUNT,
        pwd: OWNER_PWD,
        nick: "站长",
        role: "管理员",
        balance: 0,
        created: "2026-11-20",
        state: "正常"
      };
      list.unshift(owner);
      changed = true;
    } else {
      /* 旧数据里的 admin / admin888 一并换成新账号 */
      if (owner.account !== OWNER_ACCOUNT) {
        owner.account = OWNER_ACCOUNT;
        changed = true;
      }
      if (owner.pwd !== OWNER_PWD) {
        owner.pwd = OWNER_PWD;
        changed = true;
      }
      if (owner.role !== "管理员") {
        owner.role = "管理员";
        changed = true;
      }
    }
    if (changed) saveUsers(list);
    return list;
  }
  function isOwner(u) {
    return !!u && u.role === "管理员" && u.account === OWNER_ACCOUNT;
  }
  function saveUsers(list) {
    LS.set(KEY_USERS, list);
  }
  function findUser(uid) {
    if (!uid) return null;
    var arr = getUsers().filter(function (u) {
      return u.uid === uid;
    });
    return arr.length ? arr[0] : null;
  }
  function currentUser() {
    return findUser(LS.get(KEY_UID, ""));
  }
  function setCurrent(uid) {
    if (uid) LS.set(KEY_UID, uid);
    else LS.del(KEY_UID);
  }
  function updateUser(uid, patch) {
    var list = getUsers();
    for (var i = 0; i < list.length; i++) {
      if (list[i].uid === uid) {
        for (var k in patch) {
          if (Object.prototype.hasOwnProperty.call(patch, k)) list[i][k] = patch[k];
        }
        saveUsers(list);
        return list[i];
      }
    }
    return null;
  }
  function money2(n) {
    return Math.round(Number(n || 0) * 100) / 100;
  }

  /* ---------- 7.2 余额与充值记录 ---------- */
  function getBalance() {
    var u = currentUser();
    return u ? money2(u.balance) : 0;
  }
  function setBalance(v) {
    var u = currentUser();
    if (!u) return;
    updateUser(u.uid, { balance: money2(v) });
  }
  function getOrders() {
    return LS.get(KEY_ORDERS, []);
  }
  function saveOrders(list) {
    LS.set(KEY_ORDERS, list);
  }
  function myOrders(list) {
    var u = currentUser();
    if (!u) return [];
    return list.filter(function (o) {
      return o.uid === u.uid;
    });
  }
  function nowText() {
    var d = new Date();
    function p(n) {
      return n < 10 ? "0" + n : "" + n;
    }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  /* ---------- 7.3 购买订单（演示余额支付） ---------- */
  function getBuys() {
    return LS.get(KEY_BUYS, []);
  }
  function saveBuys(list) {
    LS.set(KEY_BUYS, list);
  }
  function myBuys() {
    var u = currentUser();
    if (!u) return [];
    return getBuys().filter(function (b) {
      return b.uid === u.uid;
    });
  }
  function loginUrl(back) {
    return "login.html" + (back ? "?back=" + encodeURIComponent(back) : "");
  }
  function requireLogin(back) {
    if (currentUser()) return true;
    toast("先登录一下再操作");
    setTimeout(function () {
      location.href = loginUrl(back);
    }, 600);
    return false;
  }

  /* ---------- 8. 社区评价 ---------- */
  function getReviews() {
    var list = LS.get(KEY_REVIEWS, null);
    if (!list || !list.length) return DEFAULT_REVIEWS.slice();
    return list;
  }
  function saveReviews(list) {
    LS.set(KEY_REVIEWS, list);
  }

  /* ---------- 9. 头部（收藏数量 / 登录态 / 导航高亮） ---------- */
  function paintCounts() {
    $$("[data-fav-count]").forEach(function (el) {
      var n = getFavs().length;
      el.textContent = n;
      el.style.display = n ? "inline-grid" : "none";
    });
  }

  function paintUserNav() {
    var u = currentUser();
    var owner = isOwner(u);
    /* 后台入口只给站长账号看，其他人连链接都看不到 */
    $$("[data-admin-only]").forEach(function (el) {
      el.style.display = owner ? "" : "none";
      var prev = el.previousElementSibling;
      if (prev && prev.tagName === "SPAN" && prev.textContent.trim() === "·") {
        prev.style.display = owner ? "" : "none";
      }
    });
    $$("[data-nav-user]").forEach(function (a) {
      if (u) {
        a.textContent = u.nick;
        a.setAttribute("href", "orders.html");
        a.setAttribute("title", "我的订单");
      } else {
        a.textContent = "登录";
        a.setAttribute("href", "login.html");
        a.removeAttribute("title");
      }
    });
    $$("[data-top-user]").forEach(function (box) {
      if (u) {
        box.innerHTML =
          "你好，" + esc(u.nick) +
          ' <span class="dot-sep">·</span> 余额 ¥' + money2(u.balance).toFixed(2) +
          ' <span class="dot-sep">·</span> <button class="link-btn" id="logoutBtn" type="button">退出</button>';
      } else {
        box.innerHTML = '<a href="login.html">登录 / 注册</a>';
      }
    });
    var out = $("#logoutBtn");
    if (out) {
      out.onclick = function () {
        setCurrent("");
        toast("已退出登录");
        setTimeout(function () {
          location.href = "index.html";
        }, 500);
      };
    }
  }

  /* ---------- 10. 卡片渲染 ---------- */
  function cardHtml(p, idx) {
    var favKey = p.cloud ? p.id : p.ref;
    var fav = isFav(favKey);
    var alt = "alt-" + (idx % 3);
    var hot = p.wants >= 9;
    var oldHtml =
      p.oldPrice && Number(p.oldPrice) > Number(p.price)
        ? '<span class="price-old">¥' + money(p.oldPrice) + "</span>"
        : "";
    return (
      '<article class="card">' +
      '<a class="card-media" href="detail.html?id=' + p.id + '" aria-label="' + esc(p.name) + '">' +
      '<img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy">' +
      '<span class="badge' + (hot ? " hot" : "") + '">' + esc(p.cond) + "</span>" +
      "</a>" +
      '<button class="fav-btn' + (fav ? " on" : "") + '" data-fav="' + favKey + '" aria-label="收藏" aria-pressed="' + fav + '">' +
      ICON.heart +
      "</button>" +
      '<div class="card-body">' +
      '<a href="detail.html?id=' + p.id + '" class="card-title">' + esc(p.name) + "</a>" +
      '<div class="price-row"><span class="price">' + money(p.price) + "</span>" + oldHtml + "</div>" +
      '<div class="seller"><span class="avatar ' + alt + '">' + esc(p.seller.slice(0, 1)) + "</span>" +
      '<span>' + esc(p.seller) + "</span>" +
      '<span class="card-meta"><span>' + p.views + " 浏览</span><span>" + p.wants + " 想要</span></span></div>" +
      "</div></article>"
    );
  }

  function bindFavButtons(root) {
    $$("[data-fav]", root || document).forEach(function (btn) {
      btn.onclick = function (e) {
        e.preventDefault();
        e.stopPropagation();
        var ref = btn.getAttribute("data-fav");
        var on = toggleFav(ref);
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", String(on));
        paintCounts();
        if (drawerOpen) renderDrawer();
      };
    });
  }

  /* ---------- 11. 抽屉 ---------- */
  var drawerOpen = false;
  var drawerTab = "fav";

  function ensureDrawer() {
    if ($("#drawer")) return;
    var html =
      '<div class="drawer-mask" id="drawerMask"></div>' +
      '<aside class="drawer" id="drawer" aria-label="我的收藏与浏览记录">' +
      '<div class="drawer-head"><h3>我的<em style="font-style:normal;color:var(--accent)">收藏</em></h3>' +
      '<button class="icon-btn" id="drawerClose" aria-label="关闭">' + ICON.close + "</button></div>" +
      '<div class="tabs"><button class="tab on" data-tab="fav">收藏夹</button>' +
      '<button class="tab" data-tab="view">最近浏览</button></div>' +
      '<div class="drawer-body" id="drawerBody"></div></aside>';
    document.body.insertAdjacentHTML("beforeend", html);

    $("#drawerClose").onclick = closeDrawer;
    $("#drawerMask").onclick = closeDrawer;
    $$(".tab", $("#drawer")).forEach(function (t) {
      t.onclick = function () {
        drawerTab = t.getAttribute("data-tab");
        $$(".tab", $("#drawer")).forEach(function (x) {
          x.classList.toggle("on", x === t);
        });
        renderDrawer();
      };
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeDrawer();
    });
  }

  function openDrawer(tab) {
    ensureDrawer();
    drawerTab = tab || "fav";
    $$(".tab", $("#drawer")).forEach(function (x) {
      x.classList.toggle("on", x.getAttribute("data-tab") === drawerTab);
    });
    renderDrawer();
    $("#drawer").classList.add("show");
    $("#drawerMask").classList.add("show");
    drawerOpen = true;
  }

  function closeDrawer() {
    if (!drawerOpen) return;
    $("#drawer").classList.remove("show");
    $("#drawerMask").classList.remove("show");
    drawerOpen = false;
  }

  function renderDrawer() {
    var body = $("#drawerBody");
    if (!body) return;
    var refs = drawerTab === "fav" ? getFavs() : getViews();
    if (!refs.length) {
      body.innerHTML =
        '<div class="empty"><b>' +
        (drawerTab === "fav" ? "收藏夹还是空的" : "还没有浏览记录") +
        "</b>" +
        (drawerTab === "fav"
          ? "看到喜欢的，点卡片右上角的心形存起来。"
          : "去首页点开一件商品，这里会自动记下。") +
        "</div>";
      return;
    }
    body.innerHTML = refs
      .map(function (ref) {
        var p = refInfo(ref);
        if (!p) return "";
        return (
          '<div class="mini">' +
          '<a href="detail.html?id=' + p.id + '"><img src="' + p.img + '" alt="' + esc(p.name) + '"></a>' +
          '<div class="mini-body"><a class="mini-title" href="detail.html?id=' + p.id + '">' + esc(p.name) + "</a>" +
          '<div class="mini-price">¥' + money(p.price) + "</div></div>" +
          (drawerTab === "fav"
            ? '<button class="mini-del" data-del="' + ref + '">移除</button>'
            : "") +
          "</div>"
        );
      })
      .join("");

    $$("[data-del]", body).forEach(function (b) {
      b.onclick = function () {
        toggleFav(b.getAttribute("data-del"));
        paintCounts();
        renderDrawer();
      };
    });
  }

  /* ---------- 12. 小助手 ---------- */
  var ASSIST_QA = [
    {
      q: "怎么面交比较安全",
      a: "建议约在人多的公共区域：图书馆门口、食堂一楼、宿舍楼下的快递点都可以。当面验货、当面付款，尽量不要先转账再见面。"
    },
    {
      q: "怎么发布闲置",
      a: "点右上角「发布闲置」，填名称、价格、成色和联系方式就行。图片拍清楚一点，成交会快很多。"
    },
    {
      q: "能改价或者下架吗",
      a: "可以。发布后到「后台管理」里能看到自己的商品，支持改价和删除。演示数据是固定的，不会被改掉。"
    },
    {
      q: "怎么充值",
      a: "进「充值中心」，选金额或用微信扫右侧收款码付款，回来填金额点提交。管理员在后台点确认后余额才增加，演示环境不会真的扣你的钱。"
    },
    {
      q: "评价是谁写的",
      a: "社区评价来自真实成交后的买家。演示版里这两条是示例数据，可以在「后台管理」里随时改成你自己的内容。"
    }
  ];

  function ensureAssist() {
    if ($("#assist")) return;
    var quick = ASSIST_QA.map(function (item, i) {
      return '<button data-q="' + i + '">' + esc(item.q) + "</button>";
    }).join("");
    var html =
      '<div class="assist" id="assist" role="dialog" aria-label="小助手">' +
      '<div class="assist-head"><b>淘小助</b><span>在线 · 秒回</span>' +
      '<button class="icon-btn" id="assistClose" style="color:#fff;margin-left:6px" aria-label="关闭">' + ICON.close + "</button></div>" +
      '<div class="assist-body" id="assistBody">' +
      '<div class="bubble bot">你好，我是淘小助。交易、发布、改价的问题都可以问我，也可以直接点下面的常见问题。</div>' +
      "</div>" +
      '<div class="quick" id="assistQuick">' + quick + "</div>" +
      '<form class="assist-input" id="assistForm"><input type="text" id="assistText" placeholder="输入你的问题…" aria-label="输入问题">' +
      "<button type=\"submit\">发送</button></form></div>";
    document.body.insertAdjacentHTML("beforeend", html);

    $("#assistClose").onclick = function () {
      $("#assist").classList.remove("show");
    };
    $$("#assistQuick button").forEach(function (b) {
      b.onclick = function () {
        var item = ASSIST_QA[Number(b.getAttribute("data-q"))];
        say(item.q, true);
        setTimeout(function () {
          say(item.a, false);
        }, 260);
      };
    });
    $("#assistForm").onsubmit = function (e) {
      e.preventDefault();
      var input = $("#assistText");
      var v = input.value.trim();
      if (!v) return;
      say(v, true);
      input.value = "";
      setTimeout(function () {
        say(reply(v), false);
      }, 300);
    };
  }

  function say(text, me) {
    var body = $("#assistBody");
    var d = document.createElement("div");
    d.className = "bubble " + (me ? "me" : "bot");
    d.textContent = text;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
  }

  function reply(q) {
    var map = [
      ["安全|面交|骗|风险", "面交尽量选人多的地方，当面验货再付款。遇到要求先付定金、或者只肯走陌生链接的，直接拒绝。"],
      ["发布|上架|卖", "点「发布闲置」填写信息即可，图片越清楚越好卖。发布后会出现在首页「我发布的」区域。"],
      ["改价|下架|删除|后台", "在「后台管理」里可以改价、删除自己发布的商品，也能改首页那两条社区评价。"],
      ["评价|评论|口碑", "首页的社区评价可以在「后台管理」里编辑，支持改昵称、星级、内容，保存后首页立刻更新。"],
      ["充值|余额|付款|收款码|扫码", "充值中心里有收款码：扫码付款后回页面填金额提交，管理员在后台确认到账，余额才会加。演示环境不建议真转钱。"],
      ["价格|贵|便宜|砍价", "二手定价一般是原价的三到五折，成色好可以往上一点。想快点出手就标低一点，留一点砍价空间。"],
      ["联系|客服|人工", "演示版没有接真实客服，有问题可以在「后台管理」的说明区留言，或者直接找任课老师。"],
      ["收藏|想要", "卡片右上角的心形可以收藏，导航栏的「收藏」里能看到全部收藏和最近浏览记录。"]
    ];
    for (var i = 0; i < map.length; i++) {
      if (new RegExp(map[i][0]).test(q)) return map[i][1];
    }
    return "这个问题我暂时答不上来。你可以试试问「怎么面交安全」「怎么发布」「能改价吗」，或者点上面的常见问题。";
  }

  /* ---------- 13. 浮动按钮 ---------- */
  function initFabs() {
    if ($("#fabs")) return;
    var html =
      '<div class="fabs" id="fabs">' +
      '<button class="fab" id="toTop" aria-label="回到顶部">' + ICON.up + "</button>" +
      '<button class="fab" id="favFab" aria-label="我的收藏">' + ICON.bag +
      '<span class="fab-badge" data-fav-count style="display:none">0</span></button>' +
      '<button class="fab fab-main" id="assistFab" aria-label="打开小助手">' + ICON.chat + "</button>" +
      "</div>";
    document.body.insertAdjacentHTML("beforeend", html);

    $("#toTop").onclick = function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    $("#favFab").onclick = function () {
      openDrawer("fav");
    };
    $("#assistFab").onclick = function () {
      ensureAssist();
      var a = $("#assist");
      a.classList.toggle("show");
    };
    window.addEventListener(
      "scroll",
      function () {
        var y = window.pageYOffset || document.documentElement.scrollTop;
        $("#toTop").classList.toggle("show", y > 420);
      },
      { passive: true }
    );
  }

  /* ============================================================
     页面：首页
     ============================================================ */
  function initHome() {
    /* 普通账号被挡在后台外面时会跳回来，这里给一句说明 */
    if (param("deny") === "admin") {
      var me0 = currentUser();
      toast(me0 ? "「" + me0.nick + "」没有后台权限，只能使用前台功能" : "后台只对站长账号开放");
    }
    /* 非站长账号看不到「去后台改」这类说明 */
    var asideNote = $("#reviewAsideNote");
    if (asideNote && !isOwner(currentUser())) {
      asideNote.textContent = "首页这两条示例评价由站长账号维护，普通账号只能浏览，不能修改。";
    }
    var state = { page: 1, cat: "全部", q: "", sort: "default" };
    var grid = $("#goodsGrid");
    var pager = $("#pager");

    function filtered() {
      /* 云端（别人手机发的）排前面，新的先看到 */
      var list = cloudPosts.concat(PRODUCTS);
      if (state.cat !== "全部") {
        list = list.filter(function (p) {
          return p.cat === state.cat;
        });
      }
      if (state.q) {
        var q = state.q.toLowerCase();
        list = list.filter(function (p) {
          return (
            p.name.toLowerCase().indexOf(q) > -1 ||
            p.seller.toLowerCase().indexOf(q) > -1 ||
            p.cat.indexOf(q) > -1 ||
            p.cond.indexOf(q) > -1
          );
        });
      }
      if (state.sort === "price-asc") {
        list.sort(function (a, b) {
          return a.price - b.price;
        });
      } else if (state.sort === "price-desc") {
        list.sort(function (a, b) {
          return b.price - a.price;
        });
      } else if (state.sort === "hot") {
        list.sort(function (a, b) {
          return b.wants - a.wants;
        });
      }
      return list;
    }

    function render() {
      var list = filtered();
      var tip = $("#resultTip");
      if (tip) {
        tip.textContent = state.q
          ? "搜索「" + state.q + "」的结果 · " + list.length + " 件"
          : "共 " + list.length + " 件 · 每页 " + PER_PAGE + " 件";
      }
      var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * PER_PAGE;
      var slice = list.slice(start, start + PER_PAGE);

      if (!slice.length) {
        grid.innerHTML =
          '<div class="empty"><b>没有找到相关的闲置</b>换个关键词，或者看看别的分类。</div>';
        pager.innerHTML = "";
      } else {
        grid.innerHTML = slice
          .map(function (p, i) {
            return cardHtml(p, start + i);
          })
          .join("");
        bindFavButtons(grid);
      }

      var showPager = list.length > PER_PAGE;
      pager.style.display = showPager ? "flex" : "none";
      if (!showPager) {
        pager.innerHTML = "";
        return;
      }
      var html = "";
      html +=
        '<button class="page-btn" data-go="' + (state.page - 1) + '"' +
        (state.page === 1 ? " disabled" : "") +
        ">上一页</button>";
      for (var i = 1; i <= pages; i++) {
        html +=
          '<button class="page-btn' + (i === state.page ? " on" : "") + '" data-go="' + i + '"' +
          ' aria-current="' + (i === state.page ? "page" : "false") + '">' + i + "</button>";
      }
      html +=
        '<button class="page-btn" data-go="' + (state.page + 1) + '"' +
        (state.page === pages ? " disabled" : "") +
        ">下一页</button>";
      html += '<span class="page-info">第 ' + state.page + " / " + pages + " 页 · 共 " + list.length + " 件</span>";
      pager.innerHTML = html;

      $$("[data-go]", pager).forEach(function (b) {
        b.onclick = function () {
          var n = Number(b.getAttribute("data-go"));
          if (!n || n < 1 || n > pages) return;
          state.page = n;
          render();
          var top = $(".section-title");
          if (top) {
            var y = top.getBoundingClientRect().top + window.pageYOffset - 90;
            window.scrollTo({ top: y, behavior: "smooth" });
          }
        };
      });
    }

    /* 分类 */
    $$("[data-cat]").forEach(function (chip) {
      chip.onclick = function () {
        $$("[data-cat]").forEach(function (c) {
          c.classList.toggle("on", c === chip);
        });
        state.cat = chip.getAttribute("data-cat");
        state.page = 1;
        render();
      };
    });

    /* 排序 */
    var sortSel = $("#sortSel");
    if (sortSel) {
      sortSel.onchange = function () {
        state.sort = sortSel.value;
        state.page = 1;
        render();
      };
    }

    /* 搜索 */
    var form = $("#searchForm");
    if (form) {
      form.onsubmit = function (e) {
        e.preventDefault();
        state.q = ($("#searchInput").value || "").trim();
        state.page = 1;
        render();
      };
    }

    /* 我发布的 */
    renderPosted();
    renderReviews();
    render();

    /* 云端商品拉回来后再画一遍：这样别人手机发的也能出现在首页 */
    if (cloudOn()) {
      loadCloud(function () {
        renderPosted();
        render();
      });
    }

    function renderPosted() {
      var me = currentUser();
      var list = getPosted().slice();
      if (me) {
        cloudPosts.forEach(function (p) {
          if (p.uid && p.uid === me.uid) list.push(p);
        });
      }
      var box = $("#postedSection");
      var gridEl = $("#postedGrid");
      if (!box || !gridEl) return;
      if (!list.length) {
        box.style.display = "none";
        return;
      }
      box.style.display = "";
      gridEl.innerHTML = list
        .map(function (p) {
          return (
            '<article class="card"><div class="card-media" style="aspect-ratio:4/3">' +
            (p.img
              ? '<img src="' + p.img + '" alt="' + esc(p.name) + '">'
              : '<div style="display:grid;place-items:center;height:100%;color:#9aa9a3;font-size:13px">暂无图片</div>') +
            '<span class="badge">' + esc(p.cond || "我发布的") + "</span></div>" +
            '<div class="card-body"><div class="card-title">' + esc(p.name) + "</div>" +
            '<div class="price-row"><span class="price">' + money(p.price) + "</span></div>" +
            '<div class="seller"><span class="avatar">' + esc((p.seller || "我").slice(0, 1)) + "</span>" +
            "<span>" + esc(p.seller || "我") + '</span><span class="card-meta"><span>' +
            esc(p.date || "") + "</span></span></div></div></article>"
          );
        })
        .join("");
    }
  }

  /* ---------- 首页社区评价 ---------- */
  function renderReviews() {
    var box = $("#reviewList");
    if (!box) return;
    var list = getReviews().filter(function (r) {
      return r.show !== false;
    });
    if (!list.length) {
      box.innerHTML =
        '<div class="empty"><b>暂时还没有公开的评价</b>可以到「后台管理」里添加一条。</div>';
      return;
    }
    box.innerHTML = list
      .slice(0, 6)
      .map(function (r, i) {
        return (
          '<article class="review">' +
          '<div class="review-top"><span class="avatar alt-' + (i % 3) + '" style="width:38px;height:38px;font-size:14px">' +
          esc((r.name || "匿").slice(0, 1)) + "</span>" +
          '<div class="review-who"><div class="review-name">' + esc(r.name) +
          '<span class="verified">已验证成交</span></div>' +
          '<div class="review-role">' + esc(r.role || "") + "</div></div>" +
          '<span class="stars" aria-label="' + r.stars + ' 星">' + starsHtml(r.stars) + "</span></div>" +
          '<p class="review-text">' + esc(r.text) + "</p>" +
          '<div class="review-foot"><span class="tag">' + esc(r.tag || "闲置交易") + "</span>" +
          "<span>" + esc(r.date || "") + "</span><span style=\"margin-left:auto\">有帮助</span></div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* ============================================================
     页面：商品详情
     ============================================================ */
  function initDetail() {
    var id = param("id") || "p1";

    function localHit(key) {
      return PRODUCTS.filter(function (x) {
        return x.id === key;
      })[0];
    }

    var hitLocal = localHit(id);
    if (hitLocal) {
      paintDetail(hitLocal);
      return;
    }
    /* 不是本地示例 → 去云端找（别人手机发布的商品走这条） */
    if (!cloudOn()) {
      paintDetail(PRODUCTS[0]);
      return;
    }
    loadCloud(function (list) {
      var hitCloud = list.filter(function (x) {
        return x.id === id;
      })[0];
      paintDetail(hitCloud || PRODUCTS[0]);
    });
  }

  function paintDetail(p) {
    if (p.cloud) pushView(p.id);
    else pushView(p.ref);
    if (!p.cloud) p.views++;

    $("#dTitle").textContent = p.name;
    $("#dPrice").textContent = money(p.price);
    $("#dOld").textContent = p.oldPrice > 0 ? "¥" + money(p.oldPrice) : "无原价";
    $("#dCond").textContent = p.cond;
    $("#dCat").textContent = p.cat;
    $("#dViews").textContent = p.views + " 次浏览";
    $("#dWants").textContent = p.wants + " 人想要";
    $("#dSeller").textContent = p.seller;
    $("#dRole").textContent = p.role;
    $("#dAvatar").textContent = p.seller.slice(0, 1);
    $("#dDesc").innerHTML = esc(p.desc).replace(/\n/g, "<br>");
    $("#crumb").textContent = p.name;

    var main = $("#gMain");
    main.src = p.img;
    main.alt = p.name;

    /* 缩略图：同一张图的不同取景，模拟多角度 */
    var positions = ["center", "left top", "right bottom", "center bottom"];
    $("#thumbs").innerHTML = positions
      .map(function (pos, i) {
        return (
          '<button class="thumb' + (i === 0 ? " on" : "") + '" data-pos="' + pos + '" aria-label="查看第 ' + (i + 1) + ' 张">' +
          '<img src="' + p.img + '" alt="" style="object-position:' + pos + '"></button>'
        );
      })
      .join("");
    $$(".thumb").forEach(function (t) {
      t.onclick = function () {
        $$(".thumb").forEach(function (x) {
          x.classList.toggle("on", x === t);
        });
        main.style.objectPosition = t.getAttribute("data-pos");
      };
    });

    /* 收藏按钮 */
    var favBtn = $("#detailFav");
    var favKey = p.cloud ? p.id : p.ref;
    function paintFav() {
      var on = isFav(favKey);
      favBtn.classList.toggle("btn-accent", on);
      favBtn.classList.toggle("btn-ghost", !on);
      $("#favText").textContent = on ? "已收藏" : "想要";
    }
    favBtn.onclick = function () {
      toggleFav(favKey);
      paintFav();
      paintCounts();
    };
    paintFav();

    $("#chatBtn").onclick = function () {
      toast("演示版暂不支持私聊，可以在小助手里问交易问题");
    };

    /* 下单：余额支付（演示） */
    var hint = $("#buyHint");
    function paintBuyHint() {
      if (!hint) return;
      var u = currentUser();
      hint.textContent = u
        ? "当前账号 " + u.nick + " · 余额 ¥" + money2(u.balance).toFixed(2) + "，下单直接从余额扣款"
        : "登录后可用余额直接下单，演示环境不接真实支付";
    }
    paintBuyHint();

    $("#buyBtn").onclick = function () {
      var u = currentUser();
      if (!u) {
        if (confirm("还没有登录，先登录再下单？")) location.href = loginUrl("detail.html?id=" + p.id);
        return;
      }
      if (u.state === "冻结") {
        toast("这个账号被管理员冻结了，暂时不能下单");
        return;
      }
      if (money2(u.balance) < p.price) {
        if (confirm("余额 ¥" + money2(u.balance).toFixed(2) + " 还不够，去充值中心？")) location.href = "wallet.html";
        return;
      }
      if (
        !confirm(
          "用余额支付 ¥" + p.price + " 买下「" + p.name + "」？\n" +
          "下单后到「我的订单」里点确认收货。"
        )
      )
        return;
      updateUser(u.uid, { balance: money2(u.balance - p.price) });
      var list = getBuys();
      /* 云端商品的正方形大图是 base64，存订单时换成占位图，别撑爆本地存储 */
      var orderImg = p.img && p.img.length > 120000 ? "tupian/1.jpg" : p.img;
      list.unshift({
        id: "b" + Date.now(),
        uid: u.uid,
        pid: p.id,
        name: p.name,
        img: orderImg,
        price: p.price,
        seller: p.seller,
        time: nowText(),
        status: "待收货"
      });
      saveBuys(list);
      paintBuyHint();
      toast("下单成功，扣款 ¥" + p.price);
      setTimeout(function () {
        location.href = "orders.html";
      }, 800);
    };

    /* 相似推荐 */
    var others = PRODUCTS.filter(function (x) {
      return x.ref !== p.ref;
    });
    var seen = {};
    var picks = [];
    others.forEach(function (x) {
      if (!seen[x.ref] && picks.length < 3) {
        seen[x.ref] = 1;
        picks.push(x);
      }
    });
    var rel = $("#relatedGrid");
    if (rel) {
      var relHtml = picks
        .map(function (x, i) {
          return cardHtml(x, i);
        })
        .join("");
      relHtml +=
        '<a class="card" href="index.html#goods" style="justify-content:center">' +
        '<div class="card-body" style="justify-content:center;align-items:center;text-align:center;gap:6px;min-height:200px">' +
        '<b style="font-family:var(--font-serif);font-size:16px;letter-spacing:.04em">还有 9 件在首页</b>' +
        '<span class="hint" style="margin:0">按分类筛选，或直接搜索关键词</span>' +
        '<span class="btn btn-ghost" style="min-height:36px;padding:7px 16px;font-size:13px">去首页看看</span>' +
        "</div></a>";
      rel.innerHTML = relHtml;
      bindFavButtons(rel);
    }

    document.title = p.name + " - 闲淘二手";
  }

  /* ============================================================
     页面：发布
     ============================================================ */
  function initPublish() {
    var form = $("#pubForm");
    if (!form) return;
    var imgData = "";
    var me = currentUser();
    if (me && $("#pubSeller") && !$("#pubSeller").value) $("#pubSeller").value = me.nick;
    var afterHint = $("#pubAfterHint");
    if (afterHint && !isOwner(me)) {
      afterHint.textContent = "商品会出现在首页「我发布的」区域，标题和价格由站长账号统一维护。";
    }

    $("#pubPhoto").onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) {
        toast("图片超过 2MB，换一张小一点的");
        e.target.value = "";
        return;
      }
      var reader = new FileReader();
      reader.onload = function (ev) {
        imgData = ev.target.result;
        var prev = $("#pubPreview");
        prev.src = imgData;
        prev.style.display = "block";
      };
      reader.readAsDataURL(f);
    };

    function fail(id, msg) {
      var field = $("#" + id).closest(".field");
      field.classList.add("has-error");
      var e = $(".error-text", field);
      if (e) e.textContent = msg;
      return false;
    }

    form.onsubmit = function (e) {
      e.preventDefault();
      var user = currentUser();
      if (!user) {
        toast("先登录再发布，商品要挂在你的账号下");
        setTimeout(function () {
          location.href = loginUrl("publish.html");
        }, 700);
        return;
      }
      $$(".field").forEach(function (f) {
        f.classList.remove("has-error");
      });
      var name = $("#pubName").value.trim();
      var price = $("#pubPrice").value.trim();
      var seller = $("#pubSeller").value.trim();
      var cond = $("#pubCond").value;
      var contact = $("#pubContact").value.trim();
      var desc = $("#pubDesc").value.trim();

      var ok = true;
      if (name.length < 2) ok = fail("pubName", "名称至少 2 个字");
      if (!/^\d+(\.\d{1,2})?$/.test(price) || Number(price) <= 0) ok = fail("pubPrice", "填一个大于 0 的数字");
      if (seller.length < 1) ok = fail("pubSeller", "填一下昵称");
      if (!ok) {
        toast("还有几项没填对");
        return;
      }

      var list = getPosted();
      list.unshift({
        id: "my" + Date.now(),
        uid: user.uid,
        name: name,
        price: Number(price),
        seller: seller,
        cond: cond,
        contact: contact,
        desc: desc,
        img: imgData,
        date: new Date().toISOString().slice(0, 10)
      });
      savePosted(list);
      if (afterHint && cloudOn()) afterHint.textContent = "正在上传到云端，所有人手机都能看到…";

      var done = function () {
        toast("发布成功，已出现在首页");
        setTimeout(function () {
          location.href = "index.html#postedSection";
        }, 700);
      };

      if (!cloudOn()) {
        done();
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      if (btn) {
        btn.disabled = true;
        btn.textContent = "上传中…";
      }
      compressImg(imgData, function (small) {
        window.Cloud.addPost({
          uid: user.uid,
          nick: seller,
          title: name,
          price: Number(price),
          origPrice: "",
          cat: "生活",
          cond: cond,
          desc: desc + (contact ? "\n联系方式：" + contact : ""),
          contact: contact,
          img: small
        })
          .then(function () {
            done();
          })
          .catch(function (err) {
            console.warn("上传云端失败：", err);
            if (btn) {
              btn.disabled = false;
              btn.textContent = "发布";
            }
            toast("云端上传失败，已先存到本机；检查 cloud.js 配置和网络");
            if (afterHint) afterHint.textContent = "上传失败：先存进了本机，别人还看不到。";
          });
      });
    };
  }

  /* ============================================================
     页面：充值中心
     ============================================================ */
  function initWallet() {
    var balEl = $("#balValue");
    if (!balEl) return;

    function paintBal() {
      var u = currentUser();
      balEl.textContent = money2(u ? u.balance : 0).toFixed(2);
      var who = $("#walletUser");
      if (who) {
        who.innerHTML = u
          ? "当前账号 <b>" + esc(u.nick) + "</b>（" + esc(u.account) + "）"
          : '<a href="' + loginUrl("wallet.html") + '">还没登录，点这里登录后再充值</a>';
      }
    }

    function renderOrders() {
      var box = $("#myOrders");
      if (!box) return;
      var list = myOrders(getOrders());
      if (!list.length) {
        box.innerHTML = '<div class="empty"><b>还没有充值记录</b>扫码付款后回这里提交，管理员确认就到账。</div>';
        return;
      }
      box.innerHTML =
        '<div class="empty" style="display:none"></div>' +
        list
          .map(function (o) {
            return (
              '<div class="order"><span class="amt">¥' + Number(o.amount).toFixed(2) + "</span>" +
              '<span class="tm">' + esc(o.time) + "</span>" +
              '<span class="st' + (o.status === "已到账" ? " done" : "") + '">' + esc(o.status) + "</span></div>"
            );
          })
          .join("");
    }

    paintBal();
    renderOrders();

    $$("[data-amt]").forEach(function (b) {
      b.onclick = function () {
        var v = Number(b.getAttribute("data-amt"));
        $$("[data-amt]").forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
        $("#amtInput").value = v;
      };
    });

    var amtInput = $("#amtInput");
    if (amtInput) {
      amtInput.oninput = function () {
        var v = Number(amtInput.value);
        $$("[data-amt]").forEach(function (x) {
          x.classList.toggle("on", Number(x.getAttribute("data-amt")) === v);
        });
      };
    }

    var form = $("#payForm");
    if (form) {
      form.onsubmit = function (e) {
        e.preventDefault();
        var u = currentUser();
        if (!u) {
          toast("先登录再提交，记录要挂在你账号上");
          setTimeout(function () {
            location.href = loginUrl("wallet.html");
          }, 700);
          return;
        }
        if (u.state === "冻结") {
          toast("账号已被冻结，暂时不能充值");
          return;
        }
        var v = Number(amtInput.value);
        if (!(v > 0)) {
          toast("先填一个大于 0 的金额");
          amtInput.focus();
          return;
        }
        if (v > 1000) {
          toast("演示单笔最多 1000 元");
          return;
        }
        var list = getOrders();
        list.unshift({
          id: "o" + Date.now(),
          uid: u.uid,
          nick: u.nick,
          amount: Math.round(v * 100) / 100,
          time: nowText(),
          status: "待确认",
          confirmed: false
        });
        saveOrders(list);
        toast("已提交，等管理员在后台确认到账");
        amtInput.value = "";
        $$("[data-amt]").forEach(function (x) {
          x.classList.remove("on");
        });
        renderOrders();
      };
    }

    var qr = $("#qrImg");
    if (qr) {
      qr.onclick = function () {
        window.open(qr.src, "_blank");
      };
    }
  }

  /* ============================================================
     页面：后台管理
     ============================================================ */
  function initAdmin() {
    var me = currentUser();
    if (!me) {
      location.replace(loginUrl("admin.html") + "&need=admin");
      return;
    }
    if (!isOwner(me)) {
      location.replace("index.html?deny=admin");
      return;
    }
    var list = getReviews();
    var box = $("#reviewEditor");
    var postedBox = $("#postedAdmin");

    function rowHtml(r, i) {
      return (
        '<div class="admin-card" data-idx="' + i + '">' +
        '<div class="admin-card-head"><b>评价 ' + (i + 1) + "</b>" +
        '<label class="switch" style="margin-left:auto"><input type="checkbox" data-f="show"' +
        (r.show !== false ? " checked" : "") +
        ">在首页显示</label>" +
        '<button class="icon-btn" data-act="del" aria-label="删除这条">' + ICON.close + "</button></div>" +
        '<div class="row-2">' +
        '<div class="field"><label>昵称</label><input class="input" data-f="name" value="' + esc(r.name) + '"></div>' +
        '<div class="field"><label>身份 / 学院</label><input class="input" data-f="role" value="' + esc(r.role || "") + '"></div>' +
        "</div>" +
        '<div class="row-2">' +
        '<div class="field"><label>关联商品</label><input class="input" data-f="tag" value="' + esc(r.tag || "") + '"></div>' +
        '<div class="field"><label>日期</label><input class="input" data-f="date" type="date" value="' + esc(r.date || "") + '"></div>' +
        "</div>" +
        '<div class="field"><label>评分</label><div class="stars-pick" data-f="stars">' +
        [1, 2, 3, 4, 5]
          .map(function (n) {
            return '<button type="button" data-star="' + n + '" class="' + (n <= r.stars ? "on" : "") + '" aria-label="' + n + ' 星">★</button>';
          })
          .join("") +
        "</div></div>" +
        '<div class="field"><label>评价内容</label><textarea class="textarea" data-f="text" rows="3">' + esc(r.text) + "</textarea></div>" +
        "</div>"
      );
    }

    function paint() {
      box.innerHTML = list.map(rowHtml).join("");
      bind();
    }

    function bind() {
      $$("[data-star]").forEach(function (b) {
        b.onclick = function () {
          var wrap = b.parentNode;
          var n = Number(b.getAttribute("data-star"));
          $$("[data-star]", wrap).forEach(function (x) {
            x.classList.toggle("on", Number(x.getAttribute("data-star")) <= n);
          });
        };
      });
      $$("[data-act='del']", box).forEach(function (b) {
        b.onclick = function () {
          var card = b.closest(".admin-card");
          var idx = Number(card.getAttribute("data-idx"));
          collect();
          list.splice(idx, 1);
          paint();
          toast("已删除，记得保存");
        };
      });
    }

    function collect() {
      $$(".admin-card", box).forEach(function (card) {
        var idx = Number(card.getAttribute("data-idx"));
        if (!list[idx]) return;
        var r = list[idx];
        r.name = $("[data-f='name']", card).value.trim() || "匿名同学";
        r.role = $("[data-f='role']", card).value.trim();
        r.tag = $("[data-f='tag']", card).value.trim();
        r.date = $("[data-f='date']", card).value;
        r.text = $("[data-f='text']", card).value.trim();
        r.show = $("[data-f='show']", card).checked;
        var on = $$("[data-star].on", card);
        r.stars = on.length || 5;
      });
    }

    paint();

    $("#addReview").onclick = function () {
      collect();
      list.push({
        id: "r" + Date.now(),
        name: "新同学",
        role: "填写学院 / 年级",
        stars: 5,
        date: new Date().toISOString().slice(0, 10),
        tag: "闲置交易",
        text: "在这里写评价内容。",
        show: true
      });
      paint();
      toast("已新增一条，填写后保存");
    };

    $("#saveReviews").onclick = function () {
      collect();
      saveReviews(list);
      toast("已保存，首页会立即更新");
    };

    $("#resetReviews").onclick = function () {
      if (!confirm("恢复成默认的两条评价？你改过的内容会丢失。")) return;
      list = DEFAULT_REVIEWS.slice();
      saveReviews(list);
      paint();
      toast("已恢复默认评价");
    };

    /* 我发布的商品 */
    function paintPosted() {
      var arr = getPosted();
      if (!arr.length) {
        postedBox.innerHTML = '<div class="empty"><b>还没有自己发布的商品</b>去「发布闲置」发一件试试。</div>';
        return;
      }
      postedBox.innerHTML = arr
        .map(function (p, i) {
          return (
            '<div class="admin-card"><div class="admin-card-head">' +
            '<b>' + esc(p.name) + "</b>" +
            '<span class="badge-soft" style="margin-left:8px">¥' + money(p.price) + "</span>" +
            '<button class="icon-btn" data-post-del="' + i + '" aria-label="删除">' + ICON.close + "</button></div>" +
            '<div class="row-2"><div class="field"><label>标题</label><input class="input" data-pf="name" value="' + esc(p.name) + '"></div>' +
            '<div class="field"><label>价格</label><input class="input" data-pf="price" type="number" min="1" step="1" value="' + p.price + '"></div></div>' +
            '<div class="hint">卖家 ' + esc(p.seller || "我") + " · 发布 " + esc(p.date || "") +
            (p.desc ? " · " + esc(String(p.desc).slice(0, 40)) : "") + "</div></div>"
          );
        })
        .join("");

      $$("[data-post-del]", postedBox).forEach(function (b) {
        b.onclick = function () {
          var arr2 = getPosted();
          arr2.splice(Number(b.getAttribute("data-post-del")), 1);
          savePosted(arr2);
          paintPosted();
          toast("已删除");
        };
      });
      $$(".admin-card", postedBox).forEach(function (card, i) {
        var nameEl = $("[data-pf='name']", card);
        var priceEl = $("[data-pf='price']", card);
        function upd() {
          var arr3 = getPosted();
          if (!arr3[i]) return;
          arr3[i].name = nameEl.value.trim() || arr3[i].name;
          var v = Number(priceEl.value);
          if (v > 0) arr3[i].price = v;
          savePosted(arr3);
        }
        nameEl.onchange = upd;
        priceEl.onchange = upd;
      });
    }
    paintPosted();

    /* 充值记录（全站，可按账号核对） */
    var ordersBox = $("#ordersAdmin");
    function paintOrders() {
      var ab = $("#adminBal");
      if (ab) ab.textContent = "全站待确认 " + getOrders().filter(function (o) { return o.status === "待确认"; }).length + " 笔";
      if (!ordersBox) return;
      var arr = getOrders();
      if (!arr.length) {
        ordersBox.innerHTML =
          '<div class="empty"><b>还没有充值申请</b>用户扫码付款后提交，这里就会出现记录。</div>';
        return;
      }
      ordersBox.innerHTML = arr
        .map(function (o, i) {
          return (
            '<div class="order"><span class="amt">¥' + Number(o.amount).toFixed(2) + "</span>" +
            '<span class="who">' + esc(o.nick || "未登录用户") + "</span>" +
            '<span class="tm">' + esc(o.time) + "</span>" +
            '<span class="st' + (o.status === "已到账" ? " done" : "") + '">' + esc(o.status) + "</span>" +
            (o.status === "已到账" ? "" : '<button class="act" data-ok="' + i + '">确认到账</button>') +
            '<button class="act del" data-od="' + i + '">删除</button></div>'
          );
        })
        .join("");

      $$("[data-ok]", ordersBox).forEach(function (b) {
        b.onclick = function () {
          var arr2 = getOrders();
          var i = Number(b.getAttribute("data-ok"));
          if (!arr2[i]) return;
          if (arr2[i].confirmed || arr2[i].status === "已到账") {
            toast("这笔已经确认过了");
            return;
          }
          var target = findUser(arr2[i].uid);
          if (!target) {
            toast("找不到这个账号，可能已被删除");
            return;
          }
          arr2[i].status = "已到账";
          arr2[i].confirmed = true;
          saveOrders(arr2);
          updateUser(target.uid, { balance: money2(Number(target.balance) + Number(arr2[i].amount)) });
          paintOrders();
          paintUsers();
          toast("已给 " + target.nick + " 加 ¥" + Number(arr2[i].amount).toFixed(2));
        };
      });
      $$("[data-od]", ordersBox).forEach(function (b) {
        b.onclick = function () {
          var arr3 = getOrders();
          arr3.splice(Number(b.getAttribute("data-od")), 1);
          saveOrders(arr3);
          paintOrders();
          toast("已删除这条记录");
        };
      });
    }
    paintOrders();

    /* ---------- 账号管理 ---------- */
    var usersBox = $("#usersAdmin");
    function buysOf(uid) {
      return getBuys().filter(function (b) {
        return b.uid === uid;
      }).length;
    }

    function paintUsers() {
      if (!usersBox) return;
      var arr = getUsers();
      var head =
        '<div class="user-row user-head">' +
        "<span>昵称 / 账号</span><span>角色</span><span>余额</span><span>订单</span><span>注册</span><span>操作</span></div>";
      var rows = arr
        .map(function (u, i) {
          var frozen = u.state === "冻结";
          return (
            '<div class="user-row' + (frozen ? " is-frozen" : "") + '" data-uid="' + esc(u.uid) + '" data-idx="' + i + '">' +
            "<span><b>" + esc(u.nick) + "</b><em>" + esc(u.account) + (u.uid === me.uid ? " · 我" : "") + "</em>" +
            (frozen ? '<em class="tag-frozen">已冻结</em>' : "") + "</span>" +
            "<span>" + esc(u.role) + "</span>" +
            '<span class="bal-cell">¥' + money2(u.balance).toFixed(2) + "</span>" +
            "<span>" + buysOf(u.uid) + " 单</span>" +
            "<span>" + esc(u.created || "-") + "</span>" +
            '<span class="user-acts">' +
            '<button class="act" data-u-act="add" data-uid="' + esc(u.uid) + '">+10 元</button>' +
            '<button class="act" data-u-act="balance" data-uid="' + esc(u.uid) + '">改余额</button>' +
            '<button class="act" data-u-act="pwd" data-uid="' + esc(u.uid) + '">重置密码</button>' +
            '<button class="act" data-u-act="freeze" data-uid="' + esc(u.uid) + '">' + (frozen ? "解冻" : "冻结") + "</button>" +
            (u.role === "管理员" ? "" : '<button class="act del" data-u-act="del" data-uid="' + esc(u.uid) + '">删除</button>') +
            "</span></div>"
          );
        })
        .join("");
      usersBox.innerHTML =
        '<div class="user-table">' + head + rows + "</div>" +
        '<div class="hint" style="margin-top:10px">共 ' + arr.length + " 个账号。密码以明文存在浏览器本地，仅供课程演示。</div>";

      $$("[data-u-act]", usersBox).forEach(function (b) {
        b.onclick = function () {
          var uid = b.getAttribute("data-uid");
          var act = b.getAttribute("data-u-act");
          var u = findUser(uid);
          if (!u) return;
          if (act === "add") {
            updateUser(uid, { balance: money2(Number(u.balance) + 10) });
            paintUsers();
            toast("已给 " + u.nick + " 加 ¥10");
          } else if (act === "balance") {
            var v = prompt("把「" + u.nick + "」的余额改成多少？", String(money2(u.balance)));
            if (v === null) return;
            if (!/^\d+(\.\d{1,2})?$/.test(v.trim())) {
              toast("只能填数字，最多两位小数");
              return;
            }
            updateUser(uid, { balance: money2(v) });
            paintUsers();
            toast("余额已改成 ¥" + money2(v).toFixed(2));
          } else if (act === "pwd") {
            if (!confirm("把「" + u.nick + "」的密码重置成 123456？")) return;
            updateUser(uid, { pwd: "123456" });
            toast("密码已重置为 123456");
          } else if (act === "freeze") {
            if (u.uid === me.uid) {
              toast("不能冻结自己的账号");
              return;
            }
            var next = u.state === "冻结" ? "正常" : "冻结";
            updateUser(uid, { state: next });
            paintUsers();
            toast(next === "冻结" ? "已冻结，该账号不能下单" : "已解冻");
          } else if (act === "del") {
            if (u.role === "管理员") {
              toast("站长账号不能删");
              return;
            }
            if (!confirm("删除账号「" + u.nick + "」？他的充值记录和订单会一起清掉。")) return;
            saveUsers(getUsers().filter(function (x) {
              return x.uid !== uid;
            }));
            saveBuys(getBuys().filter(function (x) {
              return x.uid !== uid;
            }));
            saveOrders(getOrders().filter(function (x) {
              return x.uid !== uid;
            }));
            paintUsers();
            paintOrders();
            toast("账号已删除");
          }
        };
      });
    }
    paintUsers();

    var addUserForm = $("#addUserForm");
    if (addUserForm) {
      addUserForm.onsubmit = function (e) {
        e.preventDefault();
        var nick = $("#nuNick").value.trim();
        var account = $("#nuAccount").value.trim();
        var pwd = $("#nuPwd").value.trim();
        if (account === OWNER_ACCOUNT || nick === "站长") {
          toast("这个账号名留给站长，换一个");
          return;
        }
        if (nick.length < 1 || account.length < 2 || pwd.length < 4) {
          toast("昵称、账号、密码都要填，密码至少 4 位");
          return;
        }
        var exists = getUsers().some(function (u) {
          return u.account.toLowerCase() === account.toLowerCase();
        });
        if (exists) {
          toast("这个账号名已经有人用了");
          return;
        }
        var arr = getUsers();
        arr.push({
          uid: "u" + Date.now(),
          account: account,
          pwd: pwd,
          nick: nick,
          role: "普通用户",
          balance: 0,
          created: new Date().toISOString().slice(0, 10),
          state: "正常"
        });
        saveUsers(arr);
        addUserForm.reset();
        paintUsers();
        toast("已新建账号 " + account);
      };
    }

    $("#clearAll").onclick = function () {
      if (!confirm("清空所有自己发布的数据（评价不受影响）？")) return;
      LS.del(KEY_POSTED);
      paintPosted();
      toast("已清空发布记录");
    };
  }

  /* ============================================================
     页面：登录 / 注册
     ============================================================ */
  function initLogin() {
    var back = param("back") || "index.html";
    var need = param("need");
    var tip = $("#loginTip");

    function go(u) {
      toast("欢迎回来，" + u.nick);
      setTimeout(function () {
        location.href = isOwner(u) && !param("back") ? "admin.html" : back;
      }, 500);
    }

    if (need === "admin" && tip) {
      tip.innerHTML = "这个页面只有<b>站长账号</b>能进，普通账号只能使用下单、充值、看订单这些功能。";
      tip.style.display = "";
    }
    var u0 = currentUser();
    var who = $("#loginWho");
    if (who) {
      who.innerHTML = u0
        ? "当前已登录 <b>" + esc(u0.nick) + "</b>，可以直接进去，也可以在右上角退出。"
        : "登录后可以下单、充值、看订单；也可以自己注册一个账号。";
    }

    /* 切换 登录 / 注册 */
    $$("[data-auth-tab]").forEach(function (b) {
      b.onclick = function () {
        var t = b.getAttribute("data-auth-tab");
        $$("[data-auth-tab]").forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
        $$("[data-auth-pane]").forEach(function (p) {
          p.style.display = p.getAttribute("data-auth-pane") === t ? "" : "none";
        });
      };
    });

    var loginForm = $("#loginForm");
    if (loginForm) {
      loginForm.onsubmit = function (e) {
        e.preventDefault();
        var account = $("#loginAccount").value.trim();
        var pwd = $("#loginPwd").value.trim();
        if (!account || !pwd) {
          toast("账号和密码都填一下");
          return;
        }
        var hit = getUsers().filter(function (u) {
          return u.account.toLowerCase() === account.toLowerCase() && u.pwd === pwd;
        })[0];
        if (!hit) {
          toast("账号或密码不对，看看下面的演示账号");
          $("#loginPwd").focus();
          return;
        }
        if (param("back") === "admin.html" && !isOwner(hit)) {
          if (tip) {
            tip.innerHTML = "「" + esc(hit.nick) + "」是<b>普通账号</b>，只能买东西、充值和看订单，后台只对站长账号开放。";
            tip.style.display = "";
          }
          toast("这个账号没有后台权限");
          return;
        }
        setCurrent(hit.uid);
        paintUserNav();
        go(hit);
      };
    }

    var regForm = $("#regForm");
    if (regForm) {
      regForm.onsubmit = function (e) {
        e.preventDefault();
        var nick = $("#regNick").value.trim();
        var account = $("#regAccount").value.trim();
        var pwd = $("#regPwd").value.trim();
        var pwd2 = $("#regPwd2").value.trim();
        if (nick.length < 1) return toast("填一个昵称");
        if (account.length < 2) return toast("账号至少 2 位");
        if (pwd.length < 4) return toast("密码至少 4 位");
        if (pwd !== pwd2) return toast("两次密码不一样");
        var exists = getUsers().some(function (u) {
          return u.account.toLowerCase() === account.toLowerCase();
        });
        if (exists) return toast("这个账号名已经有人用了");
        var arr = getUsers();
        var nu = {
          uid: "u" + Date.now(),
          account: account,
          pwd: pwd,
          nick: nick,
          role: "普通用户",
          balance: 0,
          created: new Date().toISOString().slice(0, 10),
          state: "正常"
        };
        arr.push(nu);
        saveUsers(arr);
        setCurrent(nu.uid);
        paintUserNav();
        go(nu);
      };
    }

    /* 一键填入演示账号 */
    $$("[data-fill]").forEach(function (b) {
      b.onclick = function () {
        var pair = b.getAttribute("data-fill").split("/");
        $("#loginAccount").value = pair[0];
        $("#loginPwd").value = pair[1];
        toast("已填入 " + pair[0] + "，点登录即可");
      };
    });

    var out = $("#loginLogout");
    if (out) {
      out.onclick = function () {
        setCurrent("");
        paintUserNav();
        toast("已退出登录");
      };
    }
  }

  /* ============================================================
     页面：我的订单（待收货 / 已完成）
     ============================================================ */
  function initOrders() {
    var box = $("#ordersList");
    if (!box) return;
    var tab = "all";

    function paintStat() {
      var list = myBuys();
      var u = currentUser();
      var pending = list.filter(function (b) {
        return b.status === "待收货";
      }).length;
      var spend = list.reduce(function (s, b) {
        return s + Number(b.price);
      }, 0);
      var s1 = $("#ordPending");
      var s2 = $("#ordSpend");
      var s3 = $("#ordBal");
      if (s1) s1.textContent = pending;
      if (s2) s2.textContent = "¥" + money2(spend).toFixed(2);
      if (s3) s3.textContent = "¥" + money2(u ? u.balance : 0).toFixed(2);
    }

    function row(b) {
      var done = b.status === "已完成";
      return (
        '<article class="ord-card">' +
        '<a class="ord-img" href="detail.html?id=' + esc(b.pid) + '"><img src="' + esc(b.img) + '" alt="' + esc(b.name) + '"></a>' +
        '<div class="ord-body">' +
        '<a class="ord-name" href="detail.html?id=' + esc(b.pid) + '">' + esc(b.name) + "</a>" +
        '<div class="ord-meta"><span>卖家 ' + esc(b.seller) + "</span><span>" + esc(b.time) + "</span></div>" +
        '<div class="ord-foot"><span class="ord-price">¥' + money2(b.price).toFixed(2) + "</span>" +
        '<span class="st' + (done ? " done" : "") + '">' + esc(b.status) + "</span>" +
        (done
          ? '<span class="ord-done">交易完成</span>'
          : '<button class="act" data-recv="' + esc(b.id) + '">确认收货</button>') +
        "</div></div></article>"
      );
    }

    function paint() {
      if (!currentUser()) {
        box.innerHTML =
          '<div class="empty"><b>登录后才有订单</b>演示账号 zhang / 123456，余额 ¥100。<br>' +
          '<a class="btn btn-primary" style="margin-top:12px" href="' + loginUrl("orders.html") + '">去登录</a></div>';
        paintStat();
        return;
      }
      var list = myBuys();
      if (tab !== "all") {
        list = list.filter(function (b) {
          return tab === "pending" ? b.status === "待收货" : b.status === "已完成";
        });
      }
      if (!list.length) {
        box.innerHTML =
          '<div class="empty"><b>' +
          (tab === "all" ? "还没有订单" : tab === "pending" ? "没有待收货的订单" : "还没有完成的订单") +
          "</b>去首页挑一件，用余额就能下单。</div>";
        paintStat();
        return;
      }
      box.innerHTML = list.map(row).join("");
      paintStat();

      $$("[data-recv]", box).forEach(function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute("data-recv");
          var arr = getBuys();
          for (var i = 0; i < arr.length; i++) {
            if (arr[i].id === id) {
              arr[i].status = "已完成";
              arr[i].doneTime = nowText();
            }
          }
          saveBuys(arr);
          toast("已确认收货，交易完成");
          paint();
        };
      });
    }

    $$("[data-order-tab]").forEach(function (b) {
      b.onclick = function () {
        tab = b.getAttribute("data-order-tab");
        $$("[data-order-tab]").forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
        paint();
      };
    });

    paint();
  }

  /* ---------- 启动 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    paintCounts();
    paintUserNav();
    initFabs();

    var page = document.body.getAttribute("data-page");
    if (page === "home") initHome();
    else if (page === "detail") initDetail();
    else if (page === "publish") initPublish();
    else if (page === "wallet") initWallet();
    else if (page === "orders") initOrders();
    else if (page === "login") initLogin();
    else if (page === "admin") initAdmin();

    /* 头部收藏入口 */
    $$("[data-open-fav]").forEach(function (b) {
      b.onclick = function (e) {
        if (e) e.preventDefault();
        openDrawer("fav");
      };
    });
    $$("[data-open-view]").forEach(function (b) {
      b.onclick = function (e) {
        if (e) e.preventDefault();
        openDrawer("view");
      };
    });
    $$("[data-open-assist]").forEach(function (b) {
      b.onclick = function () {
        ensureAssist();
        $("#assist").classList.add("show");
      };
    });
  });

  /* 供其他脚本调用 */
  window.XianTao = {
    toast: toast,
    products: PRODUCTS
  };
})();
