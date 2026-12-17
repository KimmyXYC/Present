/**
 *
 * Present by Zapic @ 2020
 * https://github.com/KawaiiZapic/Present/
 *
 * Please DO NOT remove this copyright message, as the basic respect for original author.
 *
 */

NodeList.prototype.forEach = NodeList.prototype.forEach || function (callback) {
    for (let i = 0; i < this.length; i++) {
        callback.call(this[i], this[i], i)
    }
};

function Init(feedType, feedPath, bgArr, senArr) {

    function qSlt(selector) {
        return document.querySelector(selector);
    }

    function qSltAll(selector) {
        return document.querySelectorAll(selector);
    }
    function dateParser (str){
        var reg = new RegExp("([0-9]{2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) ([0-9]{4})");
        reg = reg.exec(str);
        if(!reg){return false;}
        var monthMap = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
        var day = reg[1];
        var month = monthMap.lastIndexOf(reg[2])+1;
        var year = reg[3];
        return year+"-"+month+"-"+day;
    }
    function setArtTip(content) {
        qSlt(".article-content").classList.add("empty");
        qSlt(".article-content").innerHTML = content;
    }

    function randomSet(set) {
        for (var i = 0; i < set.length; i++) {
            var r = Math.floor(Math.random() * (set.length - i));
            var p = set[r];
            set[r] = set[i];
            set[i] = p;
        }
    }
    function articleOutput(data){
        for (var i = 0; i < data.length; i++) {
            qSlt(".article-content").innerHTML += '<p class="article-item"><a target="_blank" class="article-title" href="' + data[i].link + '">' + data[i].title + '</a><span class="article-time">' + data[i].timestamp + '</span></p>';
        }
    }

    var feed = new XMLHttpRequest();
    feed.open("GET", feedPath, true);
    feed.addEventListener("load", function () {
        qSlt(".article-container").classList.add("loaded");
        if (feed.status !== 200) {
            setArtTip('<i class="fa fa-warning"></i><p class="article-empty-tip">暂时无法连接到博客</p>');
            return;
        }
        var data = [];
        try {
            if(feedType === "json"){
                data = JSON.parse(feed.responseText);
                if (!data || data.status === -1) {
                    throw new Error();
                }
                data = data.data;
            } else if(feedType === "xml"){
                var xml = feed.responseXML;
                if(!xml){
                    throw new Error();
                }
                data = [];
                if(xml.querySelector("rss") != null){
                    xml.querySelectorAll("channel item").forEach(function (v,i){
                        if(i > 7){ return; }
                        data.push({
                            "link": v.querySelector("link").innerHTML,
                            "timestamp": dateParser(v.querySelector("pubDate").innerHTML),
                            "title": v.querySelector("title").innerHTML
                        });
                    });
                } else if(xml.querySelector("feed") != null) {
                    xml.querySelectorAll("feed entry").forEach(function (v,i){
                        if(i > 7){ return; }
                        data.push({
                            "link": v.querySelector("link").getAttribute("href"),
                            "timestamp": v.querySelector("published").innerHTML.slice(0,10),
                            "title": v.querySelector("title").innerHTML
                        });
                    });
                } else {
                    throw new Error();
                }
            }
        } catch (e) {
            setArtTip('<i class="fa fa-warning"></i><p class="article-empty-tip">暂时无法连接到博客</p>');
            return;
        }
        data.length === 0 ? setArtTip('<i class="fa fa-inbox"></i><p class="article-empty-tip">暂时没有文章</p>') : articleOutput(data);

    });
    feed.addEventListener("error", function () {
        qSlt(".article-container").classList.add("loaded");
        setArtTip('<i class="fa fa-warning"></i><p class="article-empty-tip">暂时无法连接到博客</p>');
    });
    feed.send();
    var sBg = bgArr[Math.floor(Math.random() * bgArr.length)];
    qSlt(".background-layer").style.backgroundImage = "url(" + sBg.thumb + ")";
    var bgLoader = new Image();
    bgLoader.src = sBg.url;
    var bgTimeout = -1;

    function bgHandler() {
        bgTimeout === -1 ? 0 : clearTimeout(bgTimeout);
        qSlt(".background-layer").style.backgroundImage = "url(" + sBg.url + ")";
        qSlt(".background-layer").classList.remove("loading");
    }

    bgLoader.complete ? bgHandler() : (function () {
        bgLoader.addEventListener("load", bgHandler);
        bgTimeout = setTimeout(function () {
            qSlt(".background-layer").classList.add("loading");
        }, 1000);
    })();
    var doki = new Typinyin();
    randomSet(senArr);
    doki.setOptions({
        sentences: senArr,
        startDelay: 1000,
        typeSpeed: 100,
        pause: 3000,
        backSpeed: 60,
        cursorChar: "|",
        loop: true,
    });
    window.addEventListener("DOMContentLoaded", function () {
        qSlt(".circle-line").addEventListener("animationiteration", function () {
            doki.attach(".dokidoki-text");
            qSlt(".self-avatar").classList.add("finished");
            qSlt(".content-layer").classList.add("finished");
            setTimeout(function () {
                document.body.classList.remove("locked");
                qSlt(".content-layer").classList.remove("finished");
                qSlt(".self-avatar").classList.add("no-delay");
                doki.init();
            }, 1500);
            qSltAll(".switcher-btn").forEach(function (v) {
                var id = v.id.substr(-1);
                v.addEventListener("click", function () {
                    qSlt(".content-container").setAttribute("data-selection",id);
                });
            });
        }, {once: true});
        qSlt(".content-container").setAttribute("data-selection",1);
    });
    var selfWrapper = qSlt(".self-wrapper");
    var contentCon = qSlt(".content-container");
    var selInd = qSlt(".btn-select-indicator");
    function handleTouchMove(eMove) {
        var rMove = eMove - ((parseInt(contentCon.getAttribute("data-selection")) - 1) / 3 * selfWrapper.offsetWidth);
        if(rMove > 0) {
            rMove = Math.atan(rMove / 200) * 50;
        } else if(rMove < selfWrapper.offsetWidth * -0.6666) {
            rMove = selfWrapper.offsetWidth * -0.6666 + Math.atan((rMove - selfWrapper.offsetWidth * -0.6666) / 200) * 50;
        }
        selfWrapper.style.transform = "translateX(" + (rMove).toString() + "px)";
        selInd.style.transform = "translateX(" + (-rMove/3).toString() + "px)"
    }
    var tid = -1;
    var tMovement = {
        x: [0,0,0,0,0],
        time: [0,0,0,0,0],
        acc: 0
    };
    var eMove = 0;
    qSlt(".self-wrapper").addEventListener("touchstart",function (e){
        tid = e.changedTouches[0].identifier;
        eMove = e.changedTouches[0].pageX;
        selfWrapper.style.transition = "none";
        selInd.style.transition = "none";
    });
    qSlt(".self-wrapper").addEventListener("touchmove",function (e){
        if(e.changedTouches[0].identifier !== tid) {
            return;
        }
        var evt = e.changedTouches[0];
        tMovement.x.unshift(evt.pageX);
        tMovement.time.unshift(e.timeStamp);
        tMovement.x.pop();
        tMovement.time.pop();
        var x = (tMovement.x[0] + tMovement.x[1] + tMovement.x[2] + tMovement.x[3] + tMovement.x[4]) / 5 - evt.pageX;
        var time = e.timeStamp - (tMovement.time[0] + tMovement.time[1] + tMovement.time[2] + tMovement.time[3] + tMovement.time[4]) / 5 ;
        tMovement.acc = x / time;
        handleTouchMove(evt.pageX - eMove);
    });
    qSlt(".self-wrapper").addEventListener("touchcancel",function (){
        tid = -1;
        selfWrapper.style.transition = "";
        selfWrapper.style.transform = "";
        selInd.style.transform = "";
        selInd.style.transition = "";
    });
    qSlt(".self-wrapper").addEventListener("touchend",function (e){
        tid = -1;
        var evt = e.changedTouches[0];
        if(Math.abs(tMovement.acc) > 0.05 || Math.abs(eMove - evt.pageX)  > selfWrapper.offsetWidth * 0.1) {
            var sel = parseInt(contentCon.getAttribute("data-selection"))
            if(tMovement.acc > 0 && sel < 3) {
                contentCon.setAttribute("data-selection", sel + 1);
            } else if(tMovement.acc < 0 &&sel > 1) {
                contentCon.setAttribute("data-selection", sel - 1);
            }
        }
        selfWrapper.style.transition = "";
        selfWrapper.style.transform = "";
        selInd.style.transform = "";
        selInd.style.transition = "";
    });
}
(function initCialloStage() {
    var stage = document.querySelector(".ciallo-stage");
    var contentCon = document.querySelector(".content-container");
    if (!stage || !contentCon) {
        return;
    }
    var text = "Ciallo～(∠・ω< )⌒☆";
    var palette = [
        "#fb7299",
        "#ff4d6d",
        "#ff6b6b",
        "#f97316",
        "#f59e0b",
        "#eab308",
        "#84cc16",
        "#22c55e",
        "#10b981",
        "#14b8a6",
        "#06b6d4",
        "#0ea5e9",
        "#3b82f6",
        "#6366f1",
        "#8b5cf6",
        "#a855f7",
        "#d946ef",
        "#ec4899"
    ];
    var laneCount = 9;
    var speeds = [54, 62, 70, 78, 86, 94, 102, 112, 122, 134];
    var sizes = [18, 19, 20, 21, 22, 23, 24, 19, 21, 22, 20, 23, 18, 22, 20, 24, 19, 21];
    var runners = [];
    var rafId = 0;
    var lastTime = 0;

    function shuffle(arr) {
        var copy = arr.slice();
        for (var i = copy.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = copy[i];
            copy[i] = copy[j];
            copy[j] = tmp;
        }
        return copy;
    }

    var colors = shuffle(palette);
    for (var i = 0; i < colors.length; i++) {
        var el = document.createElement("span");
        el.className = "ciallo-runner";
        el.textContent = text;
        el.style.color = colors[i];
        el.style.fontSize = sizes[i % sizes.length] + "px";
        stage.appendChild(el);
        runners.push({
            el: el,
            lane: i % laneCount,
            wave: Math.floor(i / laneCount),
            x: 0,
            width: 0,
            speed: speeds[i % speeds.length]
        });
    }

    function laneMaxRight(lane, excludeRunner) {
        var maxR = -Infinity;
        for (var i = 0; i < runners.length; i++) {
            var other = runners[i];
            if (other === excludeRunner || other.lane !== lane) {
                continue;
            }
            var rEdge = other.x + other.width;
            if (rEdge > maxR) {
                maxR = rEdge;
            }
        }
        return maxR;
    }

    function resetRunners() {
        var stageW = stage.clientWidth || 300;
        var stageH = stage.clientHeight || 296;
        var laneH = stageH / laneCount;
        var laneOrder = [];
        for (var l = 0; l < laneCount; l++) {
            laneOrder.push(l);
        }
        laneOrder = shuffle(laneOrder);
        var laneRank = {};
        for (var k = 0; k < laneOrder.length; k++) {
            laneRank[laneOrder[k]] = k;
        }

        var waveOffsets = [];
        var acc = 0;
        for (var m = 0; m < laneCount; m++) {
            waveOffsets.push(acc);
            acc += 8 + Math.random() * 24;
        }

        var laneSpeeds = shuffle(speeds);
        for (var i = 0; i < runners.length; i++) {
            var r = runners[i];
            var elH = r.el.offsetHeight || 24;
            var elW = r.el.offsetWidth || 200;
            var baseTop = r.lane * laneH + (laneH - elH) / 2;
            var jitter = (Math.random() - 0.5) * Math.min(6, Math.max(0, laneH - elH));
            var top = Math.max(1, Math.min(stageH - elH - 1, baseTop + jitter));

            r.width = elW;
            r.speed = laneSpeeds[r.lane % laneSpeeds.length] + (Math.random() - 0.5) * 10;
            var baseStart = stageW + waveOffsets[laneRank[r.lane]];
            if (r.wave === 0) {
                r.x = baseStart;
            } else {
                r.x = baseStart + elW + 22 + Math.random() * 75;
            }
            r.el.style.top = top.toFixed(1) + "px";
            r.el.style.transform = "translate3d(" + r.x.toFixed(2) + "px, 0, 0)";
        }
    }

    function tick(now) {
        if (!lastTime) {
            lastTime = now;
        }
        var dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        var stageW = stage.clientWidth || 300;

        for (var i = 0; i < runners.length; i++) {
            var r = runners[i];
            r.x -= r.speed * dt;
            if (r.x < -r.width - 8) {
                r.width = r.el.offsetWidth || r.width;
                var rightmost = laneMaxRight(r.lane, r);
                var safeStart = Math.max(stageW, rightmost + 16);
                r.x = safeStart + Math.random() * 60;
                r.speed = 54 + Math.random() * 80;
            }
            r.el.style.transform = "translate3d(" + r.x.toFixed(2) + "px, 0, 0)";
        }
        rafId = window.requestAnimationFrame(tick);
    }

    function start() {
        stop();
        resetRunners();
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
        if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
        }
    }

    function syncWithTab() {
        if (contentCon.getAttribute("data-selection") === "3") {
            start();
        } else {
            stop();
        }
    }

    if (window.MutationObserver) {
        var observer = new MutationObserver(syncWithTab);
        observer.observe(contentCon, {
            attributes: true,
            attributeFilter: ["data-selection"]
        });
    }
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            for (var i = 0; i < runners.length; i++) {
                runners[i].width = runners[i].el.offsetWidth || runners[i].width;
            }
        });
    }
    syncWithTab();
})();
console.log("\n %c Present %c By Zapic \n\n", "color: #fff; background: #fb7299; padding:5px 0;", "background: #efefef; padding:5px 0;");
