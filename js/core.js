            const VIDEO_URLS = {
                youtube: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
                tiktok: q => `https://www.tiktok.com/search?q=${encodeURIComponent(q)}`,
                instagram: q => `https://www.instagram.com/explore/tags/${encodeURIComponent(q.replace(/\s+/g, ''))}/`,
                facebook: q => `https://www.facebook.com/search/videos?q=${encodeURIComponent(q)}`,
                googlevideos: q => `https://www.google.com/search?q=${encodeURIComponent(q)}&tbm=vid`,
                douyin: q => `https://www.douyin.com/search/${encodeURIComponent(q)}`,
                bilibili: q => `https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}`,
                kuaishou: q => `https://www.kuaishou.com/search/video?searchKey=${encodeURIComponent(q)}`,
                xiaohongshu: q => `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(q)}`,
                weibo: q => `https://s.weibo.com/video?q=${encodeURIComponent(q)}`,
                // Stock Free
                pexelsvideo: q => `https://www.pexels.com/search/videos/${encodeURIComponent(q)}/`,
                pixabayvideo: q => `https://pixabay.com/videos/search/${encodeURIComponent(q)}/`,
                coverr: q => `https://coverr.co/search?q=${encodeURIComponent(q)}`,
                videezy: q => `https://www.videezy.com/free-video/${encodeURIComponent(q)}`,
                lifeofvids: q => `https://lifeofvids.com/?s=${encodeURIComponent(q)}`,
                mazwai: q => `https://mazwai.com/search?q=${encodeURIComponent(q)}`,
                vidsplay: q => `https://www.vidsplay.com/?s=${encodeURIComponent(q)}`,
                // More Global
                vimeo: q => `https://vimeo.com/search?q=${encodeURIComponent(q)}`,
                dailymotion: q => `https://www.dailymotion.com/search/${encodeURIComponent(q)}`,
                twitch: q => `https://www.twitch.tv/search?term=${encodeURIComponent(q)}`,
                rumble: q => `https://rumble.com/search/video?q=${encodeURIComponent(q)}`,
                // More China
                youku: q => `https://so.youku.com/search_video/q_${encodeURIComponent(q)}`,
                iqiyi: q => `https://so.iqiyi.com/so/q_${encodeURIComponent(q)}`,
                tencentvideo: q => `https://v.qq.com/x/search/?q=${encodeURIComponent(q)}`,
                mangotv: q => `https://so.mgtv.com/so?k=${encodeURIComponent(q)}`,
                vecteezy: q => `https://www.vecteezy.com/free-videos/${encodeURIComponent(q)}`,
                dareful: q => `https://www.dareful.com/?s=${encodeURIComponent(q)}`
            };

            const IMAGE_URLS = {
                googleimages: q => `https://www.google.com/search?q=${encodeURIComponent(q)}&tbm=isch`,
                yandex: q => `https://yandex.com/images/search?text=${encodeURIComponent(q)}`,
                bingimages: q => `https://www.bing.com/images/search?q=${encodeURIComponent(q)}`,
                pinterest: q => `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`,
                tineye: q => `https://tineye.com/search?url=&query=${encodeURIComponent(q)}`,
                lenso: q => `https://lenso.ai/search?q=${encodeURIComponent(q)}`,
                unsplash: q => `https://unsplash.com/s/photos/${encodeURIComponent(q)}`,
                pexels: q => `https://www.pexels.com/search/${encodeURIComponent(q)}/`,
                pixabay: q => `https://pixabay.com/images/search/${encodeURIComponent(q)}/`,
                freepik: q => `https://www.freepik.com/search?format=search&query=${encodeURIComponent(q)}`,
                behance: q => `https://www.behance.net/search/projects?search=${encodeURIComponent(q)}`,
                dribbble: q => `https://dribbble.com/search/${encodeURIComponent(q)}`,
                artstation: q => `https://www.artstation.com/search?sort_by=relevance&query=${encodeURIComponent(q)}`,
                baidu: q => `https://image.baidu.com/search/index?tn=baiduimage&word=${encodeURIComponent(q)}`,
                sogou: q => `https://pic.sogou.com/pics?query=${encodeURIComponent(q)}`,
                huaban: q => `https://huaban.com/search?q=${encodeURIComponent(q)}`
            };

            // EBOOK SEARCH URLS
            const EBOOK_URLS = {
                // Mega Search (Top 3)
                annas: q => `https://annas-archive.li/search?q=${encodeURIComponent(q)}`,
                libgen: q => `https://libgen.li/index.php?req=${encodeURIComponent(q)}`,
                zlibrary: q => `https://z-lib.id/s/${encodeURIComponent(q)}`,

                // Search Engines
                pdfdrive: q => `https://www.pdfdrive.com/search?q=${encodeURIComponent(q)}`,
                oceanofpdf: q => `https://oceanofpdf.com/?s=${encodeURIComponent(q)}`,
                pdfbooksworld: q => `https://www.pdfbooksworld.com/search?query=${encodeURIComponent(q)}`,

                // Public Domain
                gutenberg: q => `https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(q)}`,
                openlibrary: q => `https://openlibrary.org/search?q=${encodeURIComponent(q)}`,
                archive: q => `https://archive.org/search?query=${encodeURIComponent(q)}&and[]=mediatype%3A%22texts%22`,
                standardebooks: q => `https://standardebooks.org/ebooks?query=${encodeURIComponent(q)}`,

                // Indie & Free
                manybooks: q => `https://manybooks.net/search-book?search=${encodeURIComponent(q)}`,
                smashwords: q => `https://www.smashwords.com/books/search?query=${encodeURIComponent(q)}`,
                obooko: q => `https://www.obooko.com/search?query=${encodeURIComponent(q)}`,
                epubbooks: q => `https://www.epubbooks.com/?s=${encodeURIComponent(q)}`,

                // Academic
                bookboon: q => `https://bookboon.com/en/search?q=${encodeURIComponent(q)}`,
                googlebooks: q => `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(q)}`
            };

            // MOVIE SEARCH URLS
            const MOVIE_URLS = {
                // Global Hot
                hydrahd: q => `https://hydrahd.cc/search/${encodeURIComponent(q)}`,
                cineby: q => `https://cineby.app/search?q=${encodeURIComponent(q)}`,
                fmovies: q => `https://fmoviesz.to/search/${encodeURIComponent(q)}`,
                movie456: q => `https://456movie.com/search/${encodeURIComponent(q)}`,
                sflix: q => `https://sflix.to/search/${encodeURIComponent(q)}`,
                flixhq: q => `https://flixhq.to/search/${encodeURIComponent(q)}`,

                // Legal Free Streaming
                tubi: q => `https://tubitv.com/search/${encodeURIComponent(q)}`,
                plextv: q => `https://watch.plex.tv/search?q=${encodeURIComponent(q)}`,
                plutotv: q => `https://pluto.tv/en/search/details/${encodeURIComponent(q)}`,
                rokuchannel: q => `https://therokuchannel.roku.com/search?q=${encodeURIComponent(q)}`,
                peacock: q => `https://www.peacocktv.com/watch/search?q=${encodeURIComponent(q)}`,
                freevee: q => `https://www.amazon.com/gp/video/search?phrase=${encodeURIComponent(q)}`,

                // Database & Reviews
                imdb: q => `https://www.imdb.com/find/?q=${encodeURIComponent(q)}`,
                letterboxd: q => `https://letterboxd.com/search/${encodeURIComponent(q)}/`,
                rottentomatoes: q => `https://www.rottentomatoes.com/search?search=${encodeURIComponent(q)}`,
                justwatch: q => `https://www.justwatch.com/us/search?q=${encodeURIComponent(q)}`,
                tmdb: q => `https://www.themoviedb.org/search?query=${encodeURIComponent(q)}`,

                // China
                cupfox: q => `https://cupfox.app/search?key=${encodeURIComponent(q)}`,
                libvio: q => `https://www.libvio.cc/search/${encodeURIComponent(q)}.html`,
                iyf: q => `https://www.iyf.tv/search?q=${encodeURIComponent(q)}`,
                duboku: q => `https://www.duboku.tv/vodsearch/-------------.html?wd=${encodeURIComponent(q)}`,
                cnys: q => `https://cnys.tv/vodsearch/-------------.html?wd=${encodeURIComponent(q)}`,
                olevod: q => `https://www.olevod.com/index.php/vod/search.html?wd=${encodeURIComponent(q)}`,
                nivod: q => `https://www.nivod.tv/search?keyword=${encodeURIComponent(q)}`,
                douban: q => `https://search.douban.com/movie/subject_search?search_text=${encodeURIComponent(q)}`,

                // Russia
                hdrezka: q => `https://hdrezka.ag/search/?do=search&subaction=search&q=${encodeURIComponent(q)}`,
                kinopoisk: q => `https://www.kinopoisk.ru/s/type/all/find/${encodeURIComponent(q)}/`,
                ivi: q => `https://www.ivi.tv/search/?q=${encodeURIComponent(q)}`,
                okko: q => `https://okko.tv/search/${encodeURIComponent(q)}`,
                kinogo: q => `https://kinogo.cc/search/${encodeURIComponent(q)}`,
                start: q => `https://start.ru/search?text=${encodeURIComponent(q)}`
            };

            // APK MOD SEARCH URLS
            const APK_URLS = {
                // PC Software - Torrent
                rutracker: q => `https://rutracker.org/forum/tracker.php?nm=${encodeURIComponent(q)}`,
                '1337x': q => `https://1337x.to/search/${encodeURIComponent(q)}/1/`,
                fitgirl: q => `https://fitgirl-repacks.site/?s=${encodeURIComponent(q)}`,
                dodi: q => `https://dodi-repacks.site/?s=${encodeURIComponent(q)}`,
                steamrip: q => `https://steamrip.com/?s=${encodeURIComponent(q)}`,

                // Russia - PC Software
                nnmclub: q => `https://nnmclub.to/forum/tracker.php?nm=${encodeURIComponent(q)}`,
                rutor: q => `https://rutor.info/search/0/0/000/0/${encodeURIComponent(q)}`,
                softportal: q => `https://www.softportal.com/search/?text=${encodeURIComponent(q)}`,

                // China - PC Software
                '52pojie': q => `https://www.52pojie.cn/search.php?searchsubmit=yes&srchtxt=${encodeURIComponent(q)}`,
                ghboke: q => `https://www.ghxi.com/?s=${encodeURIComponent(q)}`,
                '423down': q => `https://www.423down.com/?s=${encodeURIComponent(q)}`,
                iplaysoft: q => `https://www.iplaysoft.com/?s=${encodeURIComponent(q)}`,
                carrotchou: q => `https://www.carrotchou.blog/?s=${encodeURIComponent(q)}`,

                // Forum Uy Tín
                mobilism: q => `https://forum.mobilism.org/search.php?keywords=${encodeURIComponent(q)}&sr=topics&sf=titleonly`,
                platinmods: q => `https://platinmods.com/search/?q=${encodeURIComponent(q)}`,

                // Global Sites
                modyolo: q => `https://modyolo.com/?s=${encodeURIComponent(q)}`,
                liteapks: q => `https://liteapks.com/?s=${encodeURIComponent(q)}`,
                apkdone: q => `https://apkdone.com/?s=${encodeURIComponent(q)}`,
                happymod: q => `https://happymod.to/search.html?q=${encodeURIComponent(q)}`,
                an1: q => `https://an1.com/search/?q=${encodeURIComponent(q)}`,

                // Russia
                androeed: q => `https://androeed.io/search/?q=${encodeURIComponent(q)}`,
                '5play': q => `https://5play.org/en/search/?q=${encodeURIComponent(q)}`,

                // China
                huluxia: q => `https://www.huluxia.com/search?q=${encodeURIComponent(q)}`,
                coolapk: q => `https://www.coolapk.com/search?q=${encodeURIComponent(q)}`,
                ddooo: q => `https://www.ddooo.com/search?wd=${encodeURIComponent(q)}`,

                // APK Official
                apkpure: q => `https://apkpure.com/search?q=${encodeURIComponent(q)}`,
                apkmirror: q => `https://www.apkmirror.com/?s=${encodeURIComponent(q)}`,
                uptodown: q => `https://en.uptodown.com/android/search?q=${encodeURIComponent(q)}`
            };

            // SOFTWARE SEARCH URLS
            const SOFTWARE_URLS = {
                // Torrent Hot
                rutracker: q => `https://rutracker.org/forum/tracker.php?nm=${encodeURIComponent(q)}`,
                '1337x': q => `https://1337x.to/search/${encodeURIComponent(q)}/1/`,
                piratebay: q => `https://thepiratebay.org/search.php?q=${encodeURIComponent(q)}`,
                torrentgalaxy: q => `https://torrentgalaxy.one/torrents.php?search=${encodeURIComponent(q)}`,

                // Game PC Repacks
                fitgirl: q => `https://fitgirl-repacks.site/?s=${encodeURIComponent(q)}`,
                dodi: q => `https://dodi-repacks.site/?s=${encodeURIComponent(q)}`,
                steamrip: q => `https://steamrip.com/?s=${encodeURIComponent(q)}`,
                'gog-games': q => `https://gog-games.to/?s=${encodeURIComponent(q)}`,
                ovagames: q => `https://www.ovagames.com/?s=${encodeURIComponent(q)}`,

                // Russia - PC Software
                nnmclub: q => `https://nnmclub.to/forum/tracker.php?nm=${encodeURIComponent(q)}`,
                rutor: q => `https://rutor.info/search/0/0/000/0/${encodeURIComponent(q)}`,
                softportal: q => `https://www.softportal.com/search/?text=${encodeURIComponent(q)}`,

                // China - PC Software
                '52pojie': q => `https://www.52pojie.cn/search.php?searchsubmit=yes&srchtxt=${encodeURIComponent(q)}`,
                ghboke: q => `https://www.ghxi.com/?s=${encodeURIComponent(q)}`,
                '423down': q => `https://www.423down.com/?s=${encodeURIComponent(q)}`,
                iplaysoft: q => `https://www.iplaysoft.com/?s=${encodeURIComponent(q)}`,
                carrotchou: q => `https://www.carrotchou.blog/?s=${encodeURIComponent(q)}`,
                masuit: q => `https://masuit.com/?s=${encodeURIComponent(q)}`,

                // Direct Download
                getintopc: q => `https://getintopc.com/?s=${encodeURIComponent(q)}`,
                filecr: q => `https://filecr.com/?s=${encodeURIComponent(q)}`,
                nsaneforums: q => `https://nsaneforums.com/search/?q=${encodeURIComponent(q)}`
            };

            // WIKI/ENCYCLOPEDIA SEARCH URLS
            const WIKI_URLS = {
                // Global
                wikipedia: q => `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
                britannica: q => `https://www.britannica.com/search?query=${encodeURIComponent(q)}`,
                scholarpedia: q => `http://www.scholarpedia.org/article/Special:Search?search=${encodeURIComponent(q)}`,
                encyclopedia: q => `https://www.encyclopedia.com/gsearch?q=${encodeURIComponent(q)}`,
                stanfordphil: q => `https://plato.stanford.edu/search/searcher.py?query=${encodeURIComponent(q)}`,
                handwiki: q => `https://handwiki.org/wiki/index.php?search=${encodeURIComponent(q)}`,

                // China
                baidubaike: q => `https://baike.baidu.com/search?word=${encodeURIComponent(q)}`,
                zhihu: q => `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(q)}`,
                sogoubaike: q => `https://baike.sogou.com/Search.e?sp=${encodeURIComponent(q)}`,
                '360baike': q => `https://baike.so.com/search/?q=${encodeURIComponent(q)}`,
                kuaidong: q => `https://www.baike.com/search?keyword=${encodeURIComponent(q)}`,
                zgbk: q => `https://www.zgbk.com/ecph/words?SiteID=1&Name=${encodeURIComponent(q)}`,

                // Russia
                ruwiki: q => `https://ruwiki.ru/w/index.php?search=${encodeURIComponent(q)}`,
                ruwikipedia: q => `https://ru.wikipedia.org/wiki/Служебная:Поиск?search=${encodeURIComponent(q)}`,
                krugosvet: q => `https://www.krugosvet.ru/search/node/${encodeURIComponent(q)}`,
                akademik: q => `https://dic.academic.ru/searchall.php?SWord=${encodeURIComponent(q)}`
            };

            // HOMEPAGE URLs - for when no search query
            const HOMEPAGE_URLS = {
                // Video
                youtube: 'https://www.youtube.com',
                tiktok: 'https://www.tiktok.com',
                instagram: 'https://www.instagram.com/explore/',
                facebook: 'https://www.facebook.com/watch/',
                googlevideos: 'https://www.google.com/videohp',
                douyin: 'https://www.douyin.com',
                bilibili: 'https://www.bilibili.com',
                kuaishou: 'https://www.kuaishou.com',
                xiaohongshu: 'https://www.xiaohongshu.com',
                weibo: 'https://weibo.com',
                pexelsvideo: 'https://www.pexels.com/videos/',
                pixabayvideo: 'https://pixabay.com/videos/',
                coverr: 'https://coverr.co',
                videezy: 'https://www.videezy.com',
                lifeofvids: 'https://lifeofvids.com',
                mazwai: 'https://mazwai.com',
                vidsplay: 'https://www.vidsplay.com',
                vimeo: 'https://vimeo.com',
                dailymotion: 'https://www.dailymotion.com',
                twitch: 'https://www.twitch.tv',
                rumble: 'https://rumble.com',
                youku: 'https://www.youku.com',
                iqiyi: 'https://www.iqiyi.com',
                tencentvideo: 'https://v.qq.com',
                mangotv: 'https://www.mgtv.com',
                vecteezy: 'https://www.vecteezy.com/free-videos',
                dareful: 'https://www.dareful.com',

                // Image
                googleimages: 'https://images.google.com',
                yandex: 'https://yandex.com/images/',
                bingimages: 'https://www.bing.com/images',
                pinterest: 'https://www.pinterest.com',
                tineye: 'https://tineye.com',
                lenso: 'https://lenso.ai',
                unsplash: 'https://unsplash.com',
                pexels: 'https://www.pexels.com',
                pixabay: 'https://pixabay.com',
                freepik: 'https://www.freepik.com',
                behance: 'https://www.behance.net',
                dribbble: 'https://dribbble.com',
                artstation: 'https://www.artstation.com',
                baidu: 'https://image.baidu.com',
                sogou: 'https://pic.sogou.com',
                huaban: 'https://huaban.com',

                // Ebook
                annas: 'https://annas-archive.li',
                libgen: 'https://libgen.li',
                zlibrary: 'https://z-lib.id',
                pdfdrive: 'https://www.pdfdrive.com',
                oceanofpdf: 'https://oceanofpdf.com',
                gutenberg: 'https://www.gutenberg.org',
                openlibrary: 'https://openlibrary.org',
                standardebooks: 'https://standardebooks.org',
                manybooks: 'https://manybooks.net',
                smashwords: 'https://www.smashwords.com',
                obooko: 'https://www.obooko.com',
                epubbooks: 'https://www.epubbooks.com',
                bookboon: 'https://bookboon.com',
                googlebooks: 'https://books.google.com',

                // Movie - Global Hot
                hydrahd: 'https://hydrahd.cc',
                cineby: 'https://cineby.app',
                fmovies: 'https://fmoviesz.to',
                movie456: 'https://456movie.com',
                sflix: 'https://sflix.to',
                flixhq: 'https://flixhq.to',
                // Movie - Legal Free
                tubi: 'https://tubitv.com',
                plextv: 'https://watch.plex.tv',
                plutotv: 'https://pluto.tv',
                rokuchannel: 'https://therokuchannel.roku.com',
                peacock: 'https://www.peacocktv.com',
                freevee: 'https://www.amazon.com/gp/video/storefront',
                // Movie - Database
                imdb: 'https://www.imdb.com',
                letterboxd: 'https://letterboxd.com',
                rottentomatoes: 'https://www.rottentomatoes.com',
                justwatch: 'https://www.justwatch.com',
                tmdb: 'https://www.themoviedb.org',
                // Movie - China
                cupfox: 'https://cupfox.app',
                libvio: 'https://www.libvio.cc',
                iyf: 'https://www.iyf.tv',
                duboku: 'https://www.duboku.tv',
                cnys: 'https://cnys.tv',
                olevod: 'https://www.olevod.com',
                nivod: 'https://www.nivod.tv',
                douban: 'https://movie.douban.com',
                // Movie - Russia
                hdrezka: 'https://hdrezka.ag',
                kinopoisk: 'https://www.kinopoisk.ru',
                ivi: 'https://www.ivi.tv',
                okko: 'https://okko.tv',
                kinogo: 'https://kinogo.cc',
                start: 'https://start.ru',

                // PC Software - Torrent
                rutracker: 'https://rutracker.org',
                '1337x': 'https://1337x.to',
                fitgirl: 'https://fitgirl-repacks.site',
                dodi: 'https://dodi-repacks.site',
                steamrip: 'https://steamrip.com',
                // PC Software - Russia
                nnmclub: 'https://nnmclub.to',
                rutor: 'https://rutor.info',
                softportal: 'https://www.softportal.com',
                // PC Software - China
                '52pojie': 'https://www.52pojie.cn',
                ghboke: 'https://www.ghxi.com',
                '423down': 'https://www.423down.com',
                iplaysoft: 'https://www.iplaysoft.com',
                carrotchou: 'https://www.carrotchou.blog',
                // Software - Additional
                piratebay: 'https://thepiratebay.org',
                torrentgalaxy: 'https://torrentgalaxy.one',
                'gog-games': 'https://gog-games.to',
                ovagames: 'https://www.ovagames.com',
                masuit: 'https://masuit.com',
                getintopc: 'https://getintopc.com',
                filecr: 'https://filecr.com',
                nsaneforums: 'https://nsaneforums.com',

                // APK
                mobilism: 'https://forum.mobilism.org',
                platinmods: 'https://platinmods.com',
                modyolo: 'https://modyolo.com',
                liteapks: 'https://liteapks.com',
                apkdone: 'https://apkdone.com',
                happymod: 'https://happymod.to',
                an1: 'https://an1.com',
                androeed: 'https://androeed.io',
                '5play': 'https://5play.org',
                huluxia: 'https://www.huluxia.com',
                coolapk: 'https://www.coolapk.com',
                ddooo: 'https://www.ddooo.com',
                apkpure: 'https://apkpure.com',
                apkmirror: 'https://www.apkmirror.com',
                uptodown: 'https://en.uptodown.com/android',

                // Reverse
                tineye: 'https://tineye.com',
                yandexreverse: 'https://yandex.com/images/',
                googlereverse: 'https://images.google.com',
                bingreverse: 'https://www.bing.com/visualsearch',
                lenso: 'https://lenso.ai',
                copyseeker: 'https://copyseeker.net',
                pimeyes: 'https://pimeyes.com',
                reversely: 'https://reversely.ai',
                imgops: 'https://imgops.com',
                duplichecker: 'https://www.duplichecker.com/reverse-image-search.php',
                smallseotools: 'https://smallseotools.com/reverse-image-search/',
                saucenao: 'https://saucenao.com',
                iqdb: 'https://iqdb.org',
                trace: 'https://trace.moe',
                baidureverse: 'https://graph.baidu.com',
                sogouimage: 'https://pic.sogou.com',
                '360reverse': 'https://st.so.com',
                taobaoimage: 'https://s.taobao.com',

                // AI
                chatgpt: 'https://chatgpt.com',
                claude: 'https://claude.ai',
                gemini: 'https://gemini.google.com',
                perplexity: 'https://www.perplexity.ai',
                copilot: 'https://copilot.com',
                grok: 'https://grok.com',
                poe: 'https://poe.com',
                you: 'https://you.com',
                cursor: 'https://cursor.com',
                replit: 'https://replit.com',
                codeium: 'https://windsurf.com',
                phind: 'https://www.phind.com',
                ernie: 'https://wenxin.baidu.com',
                qianwen: 'https://tongyi.aliyun.com',
                kimi: 'https://www.kimi.com',
                doubao: 'https://www.doubao.com',
                deepseek: 'https://chat.deepseek.com',
                zhipu: 'https://chatglm.cn',
                midjourney: 'https://www.midjourney.com',
                dalle: 'https://openai.com/dall-e-3',
                ideogram: 'https://ideogram.ai',
                leonardo: 'https://leonardo.ai',

                // Discover - Mega Directories
                fmhy: 'https://fmhy.net',
                rippedguide: 'https://ripped.guide',
                wotaku: 'https://wotaku.wiki',
                theindex: 'https://theindex.moe',
                alternativeto: 'https://alternativeto.net',
                // Discover - Content Discovery
                producthunt: 'https://www.producthunt.com',
                mixcom: 'https://mix.com',
                flipboard: 'https://flipboard.com',
                digg: 'https://digg.com',
                feedly: 'https://feedly.com',
                hackernews: 'https://news.ycombinator.com',
                // Discover - Random
                discuvver: 'https://www.discuvver.com',
                cloudhiker: 'https://cloudhiker.net',
                boredbutton: 'https://www.boredbutton.com',
                // Discover - AI
                futurepedia: 'https://www.futurepedia.io',
                toolify: 'https://www.toolify.ai',
                theresanai: 'https://theresanaiforthat.com',
                // Discover - Design
                awwwards: 'https://www.awwwards.com',
                godlywebsite: 'https://recent.design',
                lapaninja: 'https://www.lapa.ninja',
                // Discover - China
                hao123: 'https://www.hao123.com',
                '360nav': 'https://hao.360.com',
                '265nav': 'https://www.265.com',
                '360ai': 'https://ai.360.com',
                uisdc: 'https://hao.uisdc.com',
                // Discover - Russia
                yandexru: 'https://yandex.ru',
                dzen: 'https://dzen.ru',
                vk: 'https://vk.com',
                '2gis': 'https://2gis.ru',
                // Encyclopedia - Global
                wikipedia: 'https://www.wikipedia.org',
                britannica: 'https://www.britannica.com',
                scholarpedia: 'http://www.scholarpedia.org',
                encyclopedia: 'https://www.encyclopedia.com',
                stanfordphil: 'https://plato.stanford.edu',
                handwiki: 'https://handwiki.org',
                // Encyclopedia - China
                baidubaike: 'https://baike.baidu.com',
                zhihu: 'https://www.zhihu.com',
                sogoubaike: 'https://baike.sogou.com',
                '360baike': 'https://baike.so.com',
                kuaidong: 'https://www.baike.com',
                zgbk: 'https://www.zgbk.com',
                // Encyclopedia - Russia
                ruwiki: 'https://ruwiki.ru',
                ruwikipedia: 'https://ru.wikipedia.org',
                krugosvet: 'https://www.krugosvet.ru',
                akademik: 'https://dic.academic.ru',

                // Vision - Image Description
                chatgptvision: 'https://chatgpt.com',
                geminivision: 'https://gemini.google.com',
                claudevision: 'https://claude.ai',
                llava: 'https://llava-vl.github.io',
                huggingfacecaption: 'https://huggingface.co/spaces/Salesforce/BLIP',
                // Vision - Video Storyboard Global
                storyboardhero: 'https://storyboardhero.ai',
                adobefirefly: 'https://firefly.adobe.com',
                ltxstudio: 'https://ltx.io',
                boords: 'https://boords.com',
                katalist: 'https://katalist.ai',
                higgsfield: 'https://higgsfield.ai',
                // Vision - China
                qwenvl: 'https://tongyi.aliyun.com',
                glm4v: 'https://chatglm.cn',
                doubaovision: 'https://www.doubao.com',
                deepseekv: 'https://chat.deepseek.com',
                // Vision - China Storyboard
                kemengai: 'https://www.kemeng.com',
                senseseko: 'https://www.sensetime.com/seko',
                // Vision - Video Caption
                submagic: 'https://www.submagic.co',
                captionsai: 'https://www.captions.ai',
                veedio: 'https://www.veed.io',
                vmakerai: 'https://www.vmaker.com',


            };

            // RESOURCES SEARCH URLS
            const RESOURCES_URLS = {
                // Scientific
                biorender: q => `https://biorender.com/`,
                mindthegraph: q => `https://mindthegraph.com/`,
                inkscape: q => `https://inkscape.org/search/?q=${encodeURIComponent(q)}`,
                illustrator: q => `https://helpx.adobe.com/illustrator/user-guide.html/search?q=${encodeURIComponent(q)}`,

                // Video
                envato: q => `https://elements.envato.com/video-templates/search/${encodeURIComponent(q)}`,
                motionarray: q => `https://motionarray.com/browse/?q=${encodeURIComponent(q)}`,
                aftereffects: q => `https://helpx.adobe.com/after-effects/user-guide.html/search?q=${encodeURIComponent(q)}`,
                premiere: q => `https://helpx.adobe.com/premiere-pro/user-guide.html/search?q=${encodeURIComponent(q)}`,
                davinci: q => `https://www.blackmagicdesign.com/search?q=${encodeURIComponent(q)}`,

                // Geography
                naturalearth: q => `https://www.naturalearthdata.com/search/?s=${encodeURIComponent(q)}`,
                mapchart: q => `https://mapchart.net/`,
                googleearth: q => `https://earth.google.com/`,
                qgis: q => `https://qgis.org/en/site/search.html?q=${encodeURIComponent(q)}`,

                // Animals
                '3dtotal': q => `https://3dtotal.com/search?q=${encodeURIComponent(q)}`,
                flaticon: q => `https://www.flaticon.com/search?word=${encodeURIComponent(q)}`,
                textures: q => `https://www.textures.com/search?q=${encodeURIComponent(q)}`
            };

            // REVERSE IMAGE SEARCH URLS - Direct upload pages
            const REVERSE_URLS = {
                // Top Reverse Search
                tineye: () => `https://tineye.com/`,
                yandexreverse: () => `https://yandex.com/images/`,
                googlereverse: () => `https://images.google.com/`,
                bingreverse: () => `https://www.bing.com/visualsearch`,

                // AI-Powered
                lenso: () => `https://lenso.ai/en`,
                copyseeker: () => `https://copyseeker.net/`,
                pimeyes: () => `https://pimeyes.com/en`,
                reversely: () => `https://reversely.ai/`,

                // Video/YouTube Search
                reversevideosearch: () => `https://www.reversevideosearch.io/`,
                berify: () => `https://berify.com/`,
                invid: () => `https://chromewebstore.google.com/detail/invid-weverify/fghbpkjdjodafkempegkghfnkpakifeg`,

                // Aggregators
                imgops: () => `https://imgops.com/`,
                duplichecker: () => `https://www.duplichecker.com/reverse-image-search.php`,
                smallseotools: () => `https://smallseotools.com/reverse-image-search/`,

                // Anime
                saucenao: () => `https://saucenao.com/`,
                iqdb: () => `https://iqdb.org/`,
                trace: () => `https://trace.moe/`,

                // China
                baidureverse: () => `https://graph.baidu.com/pcpage/index?tpl_from=pc`,
                sogouimage: () => `https://pic.sogou.com/ris`,
                '360reverse': () => `https://st.so.com/stu`,
                taobaoimage: () => `https://s.taobao.com/search?app=imgsearch`
            };

            let currentTab = 'video';
            let history = JSON.parse(localStorage.getItem('searchHistory') || '[]');

            // Tabs
            document.querySelectorAll('.tab').forEach(tab => {
                tab.addEventListener('click', () => {
                    currentTab = tab.dataset.tab;
                    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                    document.getElementById(`${currentTab}-tab`).classList.add('active');
                });
            });

            // --- RESTORED NAVIGATION LOGIC (Global Scope) ---
            function switchMacTab(tabId) {
                if (['movie', 'ebook', 'apk', 'software'].includes(tabId)) {
                    const extraGroup = document.getElementById('extraSidebarGroup');
                    const extraArrow = document.getElementById('extraSidebarArrow');
                    if (extraGroup) extraGroup.style.display = 'block';
                    if (extraArrow) extraArrow.textContent = '▾';
                }
                // Sidebar items
                document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
                const sidebarItems = document.querySelectorAll('.sidebar-item');
                sidebarItems.forEach(item => {
                    const onclick = item.getAttribute('onclick');
                    if (onclick && onclick.includes(`'${tabId}'`)) {
                        item.classList.add('active');
                    }
                });

                // Tab content
                document.querySelectorAll('.tab-content').forEach(el => {
                    el.classList.remove('active');
                    el.style.display = 'none'; // Fix: Ensure it's hidden
                });

                const content = document.getElementById(`${tabId}-tab`);
                if (content) {
                    content.classList.add('active');
                    content.style.display = 'block';
                } else {
                    // Fallback for old ID naming if needed
                    const oldContent = document.getElementById(`${tabId}-content`);
                    if (oldContent) {
                        oldContent.classList.add('active');
                        oldContent.style.display = 'block';
                    }
                }

                // Zen Mode Logic (Global)
                const macWindow = document.querySelector('.mac-window');
                macWindow.classList.add('zen-mode');

                // Auto-close sidebar on tab switch (Zen behavior)
                // If you want it to persist open state, remove the next line. 
                // But user asked for behavior "like prompt tab" which auto-hides.
                macWindow.classList.remove('zen-open');

                // Update global state if available
                if (typeof currentTab !== 'undefined') currentTab = tabId;

                // Save to localStorage
                localStorage.setItem('activeTab', tabId);
            }

            // Zen Mode Toggle
            function toggleZenSidebar() {
                const macWindow = document.querySelector('.mac-window');
                macWindow.classList.toggle('zen-open');
            }

            // Mobile sidebar toggle handled by unified implementation at bottom of file

            // Initialize: show saved tab or video tab by default
            document.addEventListener('DOMContentLoaded', function () {
                const savedTab = localStorage.getItem('activeTab');
                if (savedTab) {
                    switchMacTab(savedTab);
                } else {
                    switchMacTab('video');
                }
            });

            // Analyze Script - Extract keywords (Pattern + AI)
            async function analyzeScript(type) {
                const textarea = document.getElementById(`${type}Script`);
                const script = textarea.value.trim();

                if (!script) {
                    toast('Nhập nội dung cần phân tích');
                    return;
                }

                btn.disabled = true;



                btn.innerHTML = '<span class="loading"></span> Đang phân tích...';

                try {
                    // 1. Run Pattern Analysis (instant)
                    const keywords = extractKeywords(script);
                    displaySuggestions(type, keywords, script);

                    // 2. Run AI Analysis (async, if enabled)
                    const apiKey = localStorage.getItem('geminiApiKey');
                    const enableAI = localStorage.getItem('enableAI') !== 'false';

                    if (apiKey && enableAI) {
                        // Show AI loading
                        const aiSection = document.getElementById('aiSuggestions');
                        const aiLoading = document.getElementById('aiLoading');
                        const aiContent = document.getElementById('aiSuggestionContent');

                        aiSection.style.display = 'block';
                        aiLoading.style.display = 'flex';
                        aiContent.innerHTML = '';

                        // Call AI
                        const aiResult = await analyzeWithAI(script);
                        aiLoading.style.display = 'none';

                        if (aiResult) {
                            displayAISuggestions(type, aiResult);
                        } else {
                            const errHint = window._lastGeminiError ? ` (${escapeHtml(window._lastGeminiError)})` : ' (Kiểm tra API key trong Settings)';
                            aiContent.innerHTML = `<p style="color:#ef4444;font-size:0.75rem;">⚠️ AI không phản hồi${errHint}</p>`;
                        }
                    }
                } catch (e) {
                    console.error(e);
                    toast('Lỗi phân tích');
                }

                btn.disabled = false;
                btn.innerHTML = '✨ Gợi ý từ khóa';
            }

            // Display AI Suggestions
            function isSearchGroundingEnabled() {
                return localStorage.getItem('enableSearchGrounding') !== 'false';
            }

            function toggleSearchGrounding(enabled) {
                const val = !!enabled;
                localStorage.setItem('enableSearchGrounding', val ? 'true' : 'false');
                const videoCb = document.getElementById('videoGroundingToggle');
                const directorCb = document.getElementById('directorGroundingToggle');
                if (videoCb) videoCb.checked = val;
                if (directorCb) directorCb.checked = val;
            }
            window.isSearchGroundingEnabled = isSearchGroundingEnabled;
            window.toggleSearchGrounding = toggleSearchGrounding;

            function displayAISuggestions(type, aiResult) {
                const content = document.getElementById('aiSuggestionContent');

                let html = `
                <div class="ai-section">
                    <div class="ai-section-title">🤖 AI gợi ý: ${escapeHtml(aiResult.topic || '')}</div>
                    ${aiResult.context ? `<p style="font-size:0.7rem;color:var(--text-light);margin-bottom:0.5rem;">${escapeHtml(aiResult.context)}</p>` : ''}
            `;

                const categories = [
                    { key: 'main', label: '🏗️ Dự án nổi bật', isMain: true },
                    { key: 'realProjects', label: '🌍 Công trình thực tế' },
                    { key: 'countrySpecific', label: '🗺️ Theo quốc gia' },
                    { key: 'official', label: '🏢 Nguồn chính thức' },
                    { key: 'broll', label: '🎬 B-roll footage' },
                    { key: 'trending', label: '🔥 Trending 2025-2026' }
                ];

                categories.forEach(cat => {
                    const kws = aiResult.keywords?.[cat.key] || [];
                    if (kws.length > 0) {
                        html += `
                        <div class="suggestion-group">
                            <div class="suggestion-label">${cat.label}</div>
                            <div class="suggestion-keywords">
                                ${kws.map(k => `<span class="keyword-chip ai${cat.isMain ? ' official' : ''}" onclick="useKeyword('${type}', '${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                            </div>
                        </div>
                    `;
                    }
                });

                if (aiResult._grounding && Array.isArray(aiResult._grounding.sources) && aiResult._grounding.sources.length > 0) {
                    html += `
                    <div class="grounding-sources">
                        <div class="grounding-sources-title">🌐 Nguồn Google Search (${aiResult._grounding.sources.length})</div>
                        <div class="grounding-source-list">
                            ${aiResult._grounding.sources.slice(0, 6).map(src => `<a class="grounding-source-pill" href="${escapeHtml(src.uri)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(src.title)}">🔗 ${escapeHtml(src.domain || src.title || 'Source')}</a>`).join('')}
                        </div>
                    </div>`;
                }

                html += '</div>';
                content.innerHTML = html;
            }

            // Extract keywords from script - Enhanced version with 50+ categories
            function extractKeywords(script) {
                const result = {
                    subjects: [],      // Chủ thể
                    locations: [],     // Địa điểm
                    events: [],        // Sự kiện, năm
                    technical: [],     // Từ khóa kỹ thuật
                    official: [],      // Nguồn chính thức
                    broll: [],         // B-roll keywords
                    emotions: []       // Cảm xúc, mood
                };

                const lowerScript = script.toLowerCase();

                // 1. EXTRACT PROPER NOUNS
                const engNouns = script.match(/[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*/g) || [];

                // Extract places
                const placePatterns = [
                    /(?:dự án|kênh đào|sông|hồ|núi|thành phố|tỉnh|quốc gia|nước|đập|cầu|tòa nhà)\s+([^\s,\.]+(?:\s+[^\s,\.]+){0,3})/gi,
                    /(?:tại|ở|thuộc)\s+([A-Za-zÀ-ỹ]+(?:\s+[A-Za-zÀ-ỹ]+){0,2})/gi
                ];

                placePatterns.forEach(pattern => {
                    let match;
                    while ((match = pattern.exec(script)) !== null) {
                        if (match[1] && match[1].length > 2) {
                            result.locations.push(match[1].trim());
                        }
                    }
                });

                // 2. EXTRACT YEARS AND NUMBERS
                const years = script.match(/\b(19|20)\d{2}\b/g) || [];
                const numbers = script.match(/\d+[,.]?\d*\s*(?:km|m|ha|hecta|triệu|tỷ|billion|million|người|hectare|MW|GW|%)/gi) || [];

                years.forEach(y => result.events.push(y));
                numbers.forEach(n => result.technical.push(n.trim()));

                // 3. EXPANDED TOPIC-BASED KEYWORD DICTIONARY (50+ categories)
                const topicKeywords = {
                    // === INFRASTRUCTURE ===
                    'kênh|canal': {
                        subjects: ['canal project', 'water canal'],
                        broll: ['canal construction', 'irrigation canal', 'water flow aerial', 'canal drone footage'],
                        technical: ['irrigation system', 'water management']
                    },
                    'đập|dam': {
                        subjects: ['hydroelectric dam', 'dam construction'],
                        broll: ['dam aerial view', 'water reservoir', 'hydropower station', 'dam spillway'],
                        technical: ['hydroelectric power', 'water storage']
                    },
                    'cầu|bridge': {
                        subjects: ['bridge construction', 'famous bridge'],
                        broll: ['bridge aerial', 'suspension bridge', 'bridge timelapse', 'cable-stayed bridge']
                    },
                    'đường cao tốc|highway|expressway': {
                        broll: ['highway aerial', 'traffic timelapse', 'road construction', 'freeway drone']
                    },
                    'sân bay|airport': {
                        broll: ['airport aerial', 'runway timelapse', 'airplane takeoff', 'terminal interior']
                    },
                    'metro|tàu điện|subway': {
                        broll: ['metro station', 'subway train', 'underground railway', 'metro construction']
                    },

                    // === TECHNOLOGY ===
                    'AI|artificial intelligence|trí tuệ nhân tạo': {
                        subjects: ['artificial intelligence', 'AI technology'],
                        broll: ['AI visualization', 'neural network', 'robot automation', 'machine learning', 'data center'],
                        emotions: ['futuristic', 'innovation']
                    },
                    'robot|tự động hóa|automation': {
                        broll: ['industrial robot', 'robot arm', 'factory automation', 'robotic assembly line']
                    },
                    'blockchain|crypto|bitcoin': {
                        broll: ['cryptocurrency visualization', 'blockchain animation', 'bitcoin mining', 'digital currency']
                    },
                    'điện thoại|smartphone|mobile': {
                        broll: ['smartphone usage', 'mobile app', 'phone screen', 'tech lifestyle']
                    },
                    'xe điện|electric vehicle|EV|tesla': {
                        subjects: ['electric vehicles', 'Tesla'],
                        broll: ['EV charging', 'electric car', 'Tesla factory', 'EV battery']
                    },
                    'năng lượng tái tạo|renewable energy|solar|wind': {
                        broll: ['solar farm aerial', 'wind turbines', 'renewable energy', 'green energy'],
                        technical: ['solar panel', 'wind power']
                    },
                    '5G|6G|network': {
                        broll: ['5G tower', 'network visualization', 'data transmission', 'telecommunication']
                    },
                    'vũ trụ|space|NASA|SpaceX|rocket': {
                        subjects: ['space exploration', 'SpaceX', 'NASA'],
                        broll: ['rocket launch', 'space station', 'satellite orbit', 'astronaut', 'Earth from space']
                    },

                    // === FAMOUS PEOPLE ===
                    'elon musk': {
                        subjects: ['Elon Musk interview', 'Elon Musk speech'],
                        broll: ['Tesla factory', 'SpaceX launch', 'Starlink satellite'],
                        official: ['Elon Musk Twitter', 'Tesla announcement']
                    },
                    'jeff bezos|amazon': {
                        subjects: ['Jeff Bezos', 'Amazon'],
                        broll: ['Amazon warehouse', 'Blue Origin', 'e-commerce logistics']
                    },
                    'bill gates|microsoft': {
                        subjects: ['Bill Gates interview', 'Microsoft'],
                        broll: ['tech conference', 'philanthropy', 'Gates Foundation']
                    },
                    'mark zuckerberg|meta|facebook': {
                        subjects: ['Mark Zuckerberg', 'Meta'],
                        broll: ['VR headset', 'metaverse', 'social media', 'Facebook headquarters']
                    },
                    'steve jobs|apple': {
                        subjects: ['Steve Jobs keynote', 'Apple'],
                        broll: ['iPhone reveal', 'Apple store', 'Silicon Valley']
                    },
                    'trump|biden|obama': {
                        subjects: ['US President', 'White House'],
                        broll: ['White House speech', 'political rally', 'press conference'],
                        official: ['presidential address', 'State of the Union']
                    },
                    'putin|russia': {
                        subjects: ['Putin speech', 'Russia'],
                        broll: ['Kremlin', 'Russian military', 'Moscow cityscape']
                    },
                    'xi jinping|china': {
                        subjects: ['Xi Jinping', 'China'],
                        broll: ['Beijing cityscape', 'Great Wall', 'Chinese technology']
                    },

                    // === HISTORICAL EVENTS ===
                    'chiến tranh|war|world war': {
                        broll: ['war footage', 'military operation', 'battlefield', 'soldiers marching'],
                        emotions: ['dramatic', 'historical']
                    },
                    'cách mạng|revolution': {
                        broll: ['protest crowd', 'revolution footage', 'historical archive']
                    },
                    'động đất|earthquake': {
                        broll: ['earthquake damage', 'rescue operation', 'collapsed building', 'seismic activity']
                    },
                    'sóng thần|tsunami': {
                        broll: ['tsunami wave', 'flood damage', 'coastal destruction', 'emergency rescue']
                    },
                    'núi lửa|volcano': {
                        broll: ['volcano eruption', 'lava flow', 'volcanic ash', 'magma']
                    },
                    'covid|pandemic|đại dịch': {
                        subjects: ['COVID-19 pandemic'],
                        broll: ['hospital ICU', 'vaccine injection', 'lockdown city', 'medical workers', 'PCR test'],
                        emotions: ['crisis', 'resilience']
                    },

                    // === NATURE ===
                    'rừng|forest|jungle': {
                        broll: ['forest aerial', 'jungle wildlife', 'rainforest drone', 'misty forest']
                    },
                    'sa mạc|desert': {
                        broll: ['desert landscape', 'sand dunes', 'desert aerial', 'oasis']
                    },
                    'băng|ice|glacier|arctic': {
                        broll: ['glacier aerial', 'iceberg', 'arctic landscape', 'polar ice']
                    },
                    'động vật|animal|wildlife': {
                        broll: ['wildlife documentary', 'animal behavior', 'nature footage', 'safari']
                    },
                    'sông|river': {
                        broll: ['river aerial view', 'flowing river', 'river landscape drone']
                    },
                    'biển|ocean|sea': {
                        broll: ['ocean waves', 'underwater footage', 'coastal drone', 'marine life']
                    },
                    'núi|mountain': {
                        broll: ['mountain aerial', 'snowy peaks', 'mountain hiking', 'alpine landscape']
                    },

                    // === BUSINESS & ECONOMY ===
                    'chứng khoán|stock|trading': {
                        broll: ['stock market', 'trading floor', 'stock chart', 'Wall Street']
                    },
                    'startup|doanh nghiệp|business': {
                        broll: ['office meeting', 'startup team', 'business handshake', 'corporate office']
                    },
                    'bất động sản|real estate': {
                        broll: ['luxury apartment', 'real estate aerial', 'construction site', 'property development']
                    },
                    'ngân hàng|bank|finance': {
                        broll: ['bank building', 'money counting', 'ATM', 'financial district']
                    },

                    // === SPORTS ===
                    'bóng đá|football|soccer|world cup': {
                        broll: ['soccer match', 'stadium aerial', 'goal celebration', 'football crowd']
                    },
                    'olympic|thế vận': {
                        broll: ['Olympic ceremony', 'Olympic sports', 'medal ceremony', 'athletic competition']
                    },
                    'F1|formula 1|racing': {
                        broll: ['F1 race', 'pit stop', 'racing car', 'race track aerial']
                    },
                    'boxing|MMA|UFC': {
                        broll: ['boxing match', 'fighter training', 'UFC octagon', 'knockout']
                    },

                    // === ENTERTAINMENT ===
                    'phim|movie|cinema|hollywood': {
                        broll: ['movie premiere', 'film set', 'cinema audience', 'red carpet']
                    },
                    'âm nhạc|music|concert': {
                        broll: ['concert crowd', 'live performance', 'music festival', 'recording studio']
                    },
                    'game|gaming|esport': {
                        broll: ['esports tournament', 'gaming setup', 'gamer playing', 'game graphics']
                    },

                    // === HEALTH & SCIENCE ===
                    'bệnh viện|hospital|medical': {
                        broll: ['hospital interior', 'surgery room', 'medical equipment', 'doctor patient']
                    },
                    'vaccine|thuốc|medicine': {
                        broll: ['vaccine injection', 'laboratory research', 'pharmaceutical factory', 'medical testing']
                    },
                    'DNA|gene|genetics': {
                        broll: ['DNA helix', 'laboratory microscope', 'genetic research', 'biotech']
                    },

                    // === FOOD ===
                    'ẩm thực|food|cooking|chef': {
                        broll: ['cooking preparation', 'restaurant kitchen', 'food plating', 'chef cooking']
                    },
                    'cà phê|coffee': {
                        broll: ['coffee brewing', 'cafe atmosphere', 'barista', 'coffee plantation']
                    },

                    // === COUNTRY SPECIFIC ===
                    'việt nam|vietnam': {
                        locations: ['Vietnam'],
                        broll: ['Hanoi cityscape', 'Ho Chi Minh City', 'Vietnamese culture', 'rice field Vietnam'],
                        official: ['VTV news', 'Vietnam government']
                    },
                    'trung quốc|china|chinese': {
                        locations: ['China'],
                        broll: ['Shanghai skyline', 'Beijing cityscape', 'Chinese technology', 'Great Wall drone']
                    },
                    'mỹ|america|USA|united states': {
                        locations: ['USA'],
                        broll: ['New York City', 'American flag', 'US cityscape', 'Silicon Valley']
                    },
                    'nhật bản|japan|japanese': {
                        locations: ['Japan'],
                        broll: ['Tokyo cityscape', 'Japanese culture', 'Mount Fuji', 'bullet train']
                    },
                    'hàn quốc|korea|korean': {
                        locations: ['South Korea'],
                        broll: ['Seoul cityscape', 'K-pop', 'Korean technology', 'Korean culture']
                    },
                    'ấn độ|india|indian': {
                        locations: ['India'],
                        broll: ['Mumbai skyline', 'Taj Mahal', 'Indian technology', 'Bollywood']
                    },
                    'dubai|UAE|emirates': {
                        locations: ['Dubai', 'UAE'],
                        broll: ['Burj Khalifa', 'Dubai aerial', 'luxury Dubai', 'Palm Jumeirah']
                    }
                };

                // Match topics
                for (const [pattern, keywords] of Object.entries(topicKeywords)) {
                    if (new RegExp(pattern, 'i').test(script)) {
                        if (keywords.subjects) result.subjects.push(...keywords.subjects);
                        if (keywords.locations) result.locations.push(...keywords.locations);
                        if (keywords.broll) result.broll.push(...keywords.broll);
                        if (keywords.technical) result.technical.push(...keywords.technical);
                        if (keywords.official) result.official.push(...keywords.official);
                        if (keywords.emotions) result.emotions.push(...keywords.emotions);
                    }
                }

                // 4. ADD ENGLISH PROPER NOUNS TO SUBJECTS
                engNouns.filter(n => n.length > 3).forEach(n => {
                    if (!result.subjects.includes(n) && !result.locations.includes(n)) {
                        result.subjects.push(n);
                    }
                });

                // 5. GENERATE OFFICIAL KEYWORDS FROM MAIN SUBJECT
                if (result.subjects.length > 0 || result.locations.length > 0) {
                    const mainSubject = result.subjects[0] || result.locations[0];
                    if (mainSubject) {
                        result.official.push(
                            `${mainSubject} official`,
                            `${mainSubject} documentary`,
                            `${mainSubject} drone footage 4K`,
                            `${mainSubject} news report`
                        );
                    }
                }

                // 6. ADD YEAR CONTEXT TO SUBJECTS
                if (years.length > 0) {
                    const year = years[0];
                    result.subjects = result.subjects.slice(0, 3).map(s => `${s} ${year}`);
                }

                // 7. DEDUPLICATE ALL ARRAYS
                Object.keys(result).forEach(key => {
                    result[key] = [...new Set(result[key])];
                });

                return result;
            }



            // ========== AI ANALYSIS WITH GEMINI ==========
            async function analyzeWithAI(input) {
                const apiKey = localStorage.getItem('geminiApiKey');
                const enableAI = localStorage.getItem('enableAI') !== 'false';

                if (!apiKey || !enableAI) return null;

                const prompt = `Bạn là chuyên gia nghiên cứu các dự án công trình lớn trên thế giới. Phân tích input sau và GỢI Ý CÁC DỰ ÁN/CÔNG TRÌNH CÓ THẬT để tìm video minh họa.

QUAN TRỌNG: Luôn gợi ý TÊN CỤ THỂ của các dự án/công trình thật, không dùng từ khóa chung chung.

Input: "${input}"

Ví dụ: Nếu input là "kênh dẫn nước", hãy gợi ý:
- Các dự án thật: "Kachhi Canal Pakistan", "Three Gorges Dam", "Grand Ethiopian Renaissance Dam", "South-North Water Transfer China"
- KHÔNG gợi ý: "water canal", "irrigation system" (quá chung chung)

Trả về JSON (chỉ JSON, không text khác):
{
  "topic": "tên chủ đề chính bằng tiếng Anh",
  "context": "giải thích ngắn về chủ đề và các dự án nổi bật",
  "keywords": {
    "main": ["3-5 TÊN DỰ ÁN/CÔNG TRÌNH CỤ THỂ CÓ THẬT nổi tiếng nhất liên quan"],
    "realProjects": ["5-8 dự án thực tế khác trên thế giới, ưu tiên các dự án lớn, gây tranh cãi, hoặc mới hoàn thành"],
    "official": ["2-3 nguồn chính thức: tên cơ quan, tổ chức quản lý dự án"],
    "broll": ["5-8 từ khóa b-roll stock footage cho loại công trình này"],
    "countrySpecific": ["3-5 dự án tương tự ở các quốc gia khác nhau, format: TênDựÁn + Quốc gia"],
    "trending": ["2-3 dự án đang được chú ý năm 2025-2026"]
  }
}`;

                const useSearchGrounding = isSearchGroundingEnabled();
                try {
                    const data = await callGeminiGenerateContent(apiKey, {
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: {
                            temperature: 0.7,
                            maxOutputTokens: 1024
                        }
                    }, { useSearchGrounding });
                    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
                    const jsonMatch = text.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        const parsed = JSON.parse(jsonMatch[0]);
                        if (data._grounding) {
                            parsed._grounding = data._grounding;
                        }
                        return parsed;
                    }
                } catch (e) {
                    console.error('analyzeWithAI error:', e);
                    window._lastGeminiError = e?.message || 'Lỗi kết nối Gemini API';
                }

                return null;
            }

            // ========== SETTINGS FUNCTIONS ==========
            function toggleSettings() {
                const panel = document.getElementById('settingsPanel');
                panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            }

            function saveSettings() {
                const apiKeyEl = document.getElementById('geminiApiKey');
                const enableAIEl = document.getElementById('enableAI');

                if (apiKeyEl) localStorage.setItem('geminiApiKey', apiKeyEl.value.trim());
                if (enableAIEl) localStorage.setItem('enableAI', enableAIEl.checked);

                toast('Đã lưu cài đặt!');
                if (typeof autoSyncToDrive === 'function') autoSyncToDrive();
                toggleSettings();
            }

            function loadSettings() {
                const apiKey = localStorage.getItem('geminiApiKey') || '';
                const enableAI = localStorage.getItem('enableAI') !== 'false';

                const apiKeyEl = document.getElementById('geminiApiKey');
                const enableAIEl = document.getElementById('enableAI');
                if (apiKeyEl) apiKeyEl.value = apiKey;
                if (enableAIEl) enableAIEl.checked = enableAI;
            }

            // Load settings on page load
            document.addEventListener('DOMContentLoaded', () => {
                loadSettings();
                initLanguageDropdowns();
            });

            // ========== COUNTRY DROPDOWN (with primary language) ==========
            const ALL_COUNTRIES = [
                // Global
                { code: '', name: 'Tất cả quốc gia', flag: '🌐', lang: '' },

                // Đông Nam Á
                { code: 'VN', name: 'Việt Nam', flag: '🇻🇳', lang: 'vi' },
                { code: 'TH', name: 'Thái Lan', flag: '🇹🇭', lang: 'th' },
                { code: 'ID', name: 'Indonesia', flag: '🇮🇩', lang: 'id' },
                { code: 'MY', name: 'Malaysia', flag: '🇲🇾', lang: 'ms' },
                { code: 'SG', name: 'Singapore', flag: '🇸🇬', lang: 'en' },
                { code: 'PH', name: 'Philippines', flag: '🇵🇭', lang: 'tl' },
                { code: 'MM', name: 'Myanmar', flag: '🇲🇲', lang: 'my' },
                { code: 'KH', name: 'Campuchia', flag: '🇰🇭', lang: 'km' },
                { code: 'LA', name: 'Lào', flag: '🇱🇦', lang: 'lo' },
                { code: 'BN', name: 'Brunei', flag: '🇧🇳', lang: 'ms' },
                { code: 'TL', name: 'Timor-Leste', flag: '🇹🇱', lang: 'pt' },

                // Đông Á
                { code: 'CN', name: 'Trung Quốc', flag: '🇨🇳', lang: 'zh-CN' },
                { code: 'TW', name: 'Đài Loan', flag: '🇹🇼', lang: 'zh-TW' },
                { code: 'HK', name: 'Hồng Kông', flag: '🇭🇰', lang: 'zh-TW' },
                { code: 'JP', name: 'Nhật Bản', flag: '🇯🇵', lang: 'ja' },
                { code: 'KR', name: 'Hàn Quốc', flag: '🇰🇷', lang: 'ko' },
                { code: 'MN', name: 'Mông Cổ', flag: '🇲🇳', lang: 'mn' },

                // Nam Á
                { code: 'IN', name: 'Ấn Độ', flag: '🇮🇳', lang: 'hi' },
                { code: 'PK', name: 'Pakistan', flag: '🇵🇰', lang: 'ur' },
                { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', lang: 'bn' },
                { code: 'NP', name: 'Nepal', flag: '🇳🇵', lang: 'ne' },
                { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰', lang: 'si' },
                { code: 'AF', name: 'Afghanistan', flag: '🇦🇫', lang: 'fa' },

                // Trung Đông
                { code: 'SA', name: 'Ả Rập Saudi', flag: '🇸🇦', lang: 'ar' },
                { code: 'AE', name: 'UAE', flag: '🇦🇪', lang: 'ar' },
                { code: 'IR', name: 'Iran', flag: '🇮🇷', lang: 'fa' },
                { code: 'IQ', name: 'Iraq', flag: '🇮🇶', lang: 'ar' },
                { code: 'IL', name: 'Israel', flag: '🇮🇱', lang: 'he' },
                { code: 'TR', name: 'Thổ Nhĩ Kỳ', flag: '🇹🇷', lang: 'tr' },
                { code: 'EG', name: 'Ai Cập', flag: '🇪🇬', lang: 'ar' },
                { code: 'QA', name: 'Qatar', flag: '🇶🇦', lang: 'ar' },
                { code: 'KW', name: 'Kuwait', flag: '🇰🇼', lang: 'ar' },
                { code: 'OM', name: 'Oman', flag: '🇴🇲', lang: 'ar' },
                { code: 'JO', name: 'Jordan', flag: '🇯🇴', lang: 'ar' },
                { code: 'LB', name: 'Lebanon', flag: '🇱🇧', lang: 'ar' },
                { code: 'SY', name: 'Syria', flag: '🇸🇾', lang: 'ar' },

                // Châu Âu - Tây
                { code: 'GB', name: 'Anh', flag: '🇬🇧', lang: 'en' },
                { code: 'US', name: 'Mỹ', flag: '🇺🇸', lang: 'en' },
                { code: 'FR', name: 'Pháp', flag: '🇫🇷', lang: 'fr' },
                { code: 'DE', name: 'Đức', flag: '🇩🇪', lang: 'de' },
                { code: 'ES', name: 'Tây Ban Nha', flag: '🇪🇸', lang: 'es' },
                { code: 'IT', name: 'Ý', flag: '🇮🇹', lang: 'it' },
                { code: 'PT', name: 'Bồ Đào Nha', flag: '🇵🇹', lang: 'pt' },
                { code: 'NL', name: 'Hà Lan', flag: '🇳🇱', lang: 'nl' },
                { code: 'BE', name: 'Bỉ', flag: '🇧🇪', lang: 'nl' },
                { code: 'CH', name: 'Thụy Sĩ', flag: '🇨🇭', lang: 'de' },
                { code: 'AT', name: 'Áo', flag: '🇦🇹', lang: 'de' },
                { code: 'IE', name: 'Ireland', flag: '🇮🇪', lang: 'en' },
                { code: 'LU', name: 'Luxembourg', flag: '🇱🇺', lang: 'fr' },

                // Châu Âu - Bắc
                { code: 'SE', name: 'Thụy Điển', flag: '🇸🇪', lang: 'sv' },
                { code: 'NO', name: 'Na Uy', flag: '🇳🇴', lang: 'no' },
                { code: 'DK', name: 'Đan Mạch', flag: '🇩🇰', lang: 'da' },
                { code: 'FI', name: 'Phần Lan', flag: '🇫🇮', lang: 'fi' },
                { code: 'IS', name: 'Iceland', flag: '🇮🇸', lang: 'is' },

                // Châu Âu - Đông
                { code: 'RU', name: 'Nga', flag: '🇷🇺', lang: 'ru' },
                { code: 'UA', name: 'Ukraine', flag: '🇺🇦', lang: 'uk' },
                { code: 'PL', name: 'Ba Lan', flag: '🇵🇱', lang: 'pl' },
                { code: 'CZ', name: 'Séc', flag: '🇨🇿', lang: 'cs' },
                { code: 'SK', name: 'Slovakia', flag: '🇸🇰', lang: 'sk' },
                { code: 'HU', name: 'Hungary', flag: '🇭🇺', lang: 'hu' },
                { code: 'RO', name: 'Romania', flag: '🇷🇴', lang: 'ro' },
                { code: 'BG', name: 'Bulgaria', flag: '🇧🇬', lang: 'bg' },
                { code: 'BY', name: 'Belarus', flag: '🇧🇾', lang: 'be' },
                { code: 'MD', name: 'Moldova', flag: '🇲🇩', lang: 'ro' },

                // Châu Âu - Nam / Balkan
                { code: 'GR', name: 'Hy Lạp', flag: '🇬🇷', lang: 'el' },
                { code: 'HR', name: 'Croatia', flag: '🇭🇷', lang: 'hr' },
                { code: 'RS', name: 'Serbia', flag: '🇷🇸', lang: 'sr' },
                { code: 'SI', name: 'Slovenia', flag: '🇸🇮', lang: 'sl' },
                { code: 'BA', name: 'Bosnia', flag: '🇧🇦', lang: 'bs' },
                { code: 'ME', name: 'Montenegro', flag: '🇲🇪', lang: 'sr' },
                { code: 'MK', name: 'Bắc Macedonia', flag: '🇲🇰', lang: 'mk' },
                { code: 'AL', name: 'Albania', flag: '🇦🇱', lang: 'sq' },
                { code: 'MT', name: 'Malta', flag: '🇲🇹', lang: 'mt' },
                { code: 'CY', name: 'Cyprus', flag: '🇨🇾', lang: 'el' },

                // Châu Âu - Baltic
                { code: 'EE', name: 'Estonia', flag: '🇪🇪', lang: 'et' },
                { code: 'LV', name: 'Latvia', flag: '🇱🇻', lang: 'lv' },
                { code: 'LT', name: 'Lithuania', flag: '🇱🇹', lang: 'lt' },

                // Châu Âu - Caucasus
                { code: 'GE', name: 'Georgia', flag: '🇬🇪', lang: 'ka' },
                { code: 'AM', name: 'Armenia', flag: '🇦🇲', lang: 'hy' },
                { code: 'AZ', name: 'Azerbaijan', flag: '🇦🇿', lang: 'az' },

                // Trung Á
                { code: 'KZ', name: 'Kazakhstan', flag: '🇰🇿', lang: 'kk' },
                { code: 'UZ', name: 'Uzbekistan', flag: '🇺🇿', lang: 'uz' },
                { code: 'TM', name: 'Turkmenistan', flag: '🇹🇲', lang: 'tk' },
                { code: 'KG', name: 'Kyrgyzstan', flag: '🇰🇬', lang: 'ky' },
                { code: 'TJ', name: 'Tajikistan', flag: '🇹🇯', lang: 'tg' },

                // Châu Mỹ
                { code: 'CA', name: 'Canada', flag: '🇨🇦', lang: 'en' },
                { code: 'MX', name: 'Mexico', flag: '🇲🇽', lang: 'es' },
                { code: 'BR', name: 'Brazil', flag: '🇧🇷', lang: 'pt' },
                { code: 'AR', name: 'Argentina', flag: '🇦🇷', lang: 'es' },
                { code: 'CO', name: 'Colombia', flag: '🇨🇴', lang: 'es' },
                { code: 'CL', name: 'Chile', flag: '🇨🇱', lang: 'es' },
                { code: 'PE', name: 'Peru', flag: '🇵🇪', lang: 'es' },
                { code: 'VE', name: 'Venezuela', flag: '🇻🇪', lang: 'es' },
                { code: 'CU', name: 'Cuba', flag: '🇨🇺', lang: 'es' },

                // Châu Phi
                { code: 'ZA', name: 'Nam Phi', flag: '🇿🇦', lang: 'af' },
                { code: 'NG', name: 'Nigeria', flag: '🇳🇬', lang: 'en' },
                { code: 'KE', name: 'Kenya', flag: '🇰🇪', lang: 'sw' },
                { code: 'ET', name: 'Ethiopia', flag: '🇪🇹', lang: 'am' },
                { code: 'GH', name: 'Ghana', flag: '🇬🇭', lang: 'en' },
                { code: 'TZ', name: 'Tanzania', flag: '🇹🇿', lang: 'sw' },
                { code: 'MA', name: 'Morocco', flag: '🇲🇦', lang: 'ar' },
                { code: 'DZ', name: 'Algeria', flag: '🇩🇿', lang: 'ar' },
                { code: 'TN', name: 'Tunisia', flag: '🇹🇳', lang: 'ar' },

                // Châu Đại Dương
                { code: 'AU', name: 'Úc', flag: '🇦🇺', lang: 'en' },
                { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', lang: 'en' },
                { code: 'FJ', name: 'Fiji', flag: '🇫🇯', lang: 'en' },
                { code: 'PG', name: 'Papua New Guinea', flag: '🇵🇬', lang: 'en' }
            ];

            let selectedCountry = { video: { code: '', lang: '' }, image: { code: '', lang: '' }, ebook: { code: '', lang: '' } };

            function initLanguageDropdowns() {
                renderCountryGrid('video');
                renderCountryGrid('image');
                renderCountryGrid('ebook');

                // Close dropdown when clicking outside
                document.addEventListener('click', (e) => {
                    if (!e.target.closest('.country-selector')) {
                        document.querySelectorAll('.country-dropdown').forEach(d => d.classList.remove('show'));
                    }
                });
            }

            // Render country grid (3-column layout like Google)
            function renderCountryGrid(type, filter = '') {
                const grid = document.getElementById(`${type}CountryGrid`);
                if (!grid) return;

                const filterLower = filter.toLowerCase();
                const filtered = ALL_COUNTRIES.filter(c =>
                    c.name.toLowerCase().includes(filterLower) ||
                    c.code.toLowerCase().includes(filterLower)
                );

                grid.innerHTML = filtered.map(country => `
                <div class="country-item ${selectedCountry[type].code === country.code ? 'selected' : ''}" 
                     onclick="selectCountryFromGrid('${type}', '${country.code}', '${country.lang}', '${country.flag} ${country.name}')">
                    <span class="flag">${country.flag}</span>
                    <span>${country.name}</span>
                </div>
            `).join('');
            }

            // Filter countries in dropdown
            function filterCountries(type, value) {
                renderCountryGrid(type, value);
            }

            // Toggle country dropdown
            function toggleCountryDropdown(type) {
                const dropdown = document.getElementById(`${type}CountryDropdown`);
                const isOpen = dropdown.classList.contains('show');

                // Close all dropdowns
                document.querySelectorAll('.country-dropdown').forEach(d => d.classList.remove('show'));

                if (!isOpen) {
                    dropdown.classList.add('show');
                    dropdown.querySelector('.country-search').focus();
                }
            }

            // Select country from horizontal tabs
            async function selectCountryTab(type, btn) {
                const selector = document.getElementById(`${type}CountrySelector`);
                selector.querySelectorAll('.country-tab').forEach(t => t.classList.remove('active'));
                btn.classList.add('active');

                const countryCode = btn.dataset.country;
                const langCode = btn.dataset.lang;
                selectedCountry[type] = { code: countryCode, lang: langCode };

                // Auto-translate if there's text
                const input = document.getElementById(`${type}Input`);
                if (langCode && input.value.trim()) {
                    await translateInput(type, langCode);
                }
            }

            // Select country from dropdown grid
            async function selectCountryFromGrid(type, countryCode, langCode, displayName) {
                selectedCountry[type] = { code: countryCode, lang: langCode };

                // Update active tab
                const selector = document.getElementById(`${type}CountrySelector`);
                selector.querySelectorAll('.country-tab').forEach(t => t.classList.remove('active'));

                // Close dropdown
                document.getElementById(`${type}CountryDropdown`).classList.remove('show');
                renderCountryGrid(type);

                toast(`Đã chọn: ${displayName}`);

                // Auto-translate if there's text
                const input = document.getElementById(`${type}Input`);
                if (langCode && input.value.trim()) {
                    await translateInput(type, langCode);
                }
            }

            function renderCountryList(type, filter = '') {
                const list = document.getElementById(`${type}LangList`);
                const filterLower = filter.toLowerCase();

                const filtered = ALL_COUNTRIES.filter(country =>
                    country.name.toLowerCase().includes(filterLower) ||
                    country.code.toLowerCase().includes(filterLower)
                );

                list.innerHTML = filtered.map(country => `
                <div class="lang-item ${selectedCountry[type].code === country.code ? 'selected' : ''}" 
                     onclick="selectCountry('${type}', '${country.code}', '${country.lang}', '${country.flag} ${country.name}')">
                    <span class="flag">${country.flag}</span>
                    <span>${country.name}</span>
                </div>
            `).join('');
            }

            function toggleLangDropdown(type) {
                const dropdown = document.getElementById(`${type}LangDropdown`);
                const isOpen = dropdown.classList.contains('show');

                // Close all dropdowns
                document.querySelectorAll('.lang-dropdown').forEach(d => d.classList.remove('show'));

                if (!isOpen) {
                    dropdown.classList.add('show');
                    dropdown.querySelector('.lang-search').focus();
                }
            }

            function filterLanguages(type, value) {
                renderCountryList(type, value);
            }

            function selectLang(type, code, displayName) {
                // Find country by code or lang
                const country = ALL_COUNTRIES.find(c => c.code === code || c.lang === code) || ALL_COUNTRIES[0];
                selectCountry(type, country.code, country.lang, displayName);
            }

            async function selectCountry(type, countryCode, langCode, displayName) {
                selectedCountry[type] = { code: countryCode, lang: langCode };
                document.getElementById(`${type}SelectedLang`).textContent = displayName;
                document.getElementById(`${type}LangDropdown`).classList.remove('show');
                renderCountryList(type);

                // Auto-translate if language is selected and there's text in the input
                const input = document.getElementById(`${type}Input`);
                if (langCode && input.value.trim()) {
                    await translateInput(type, langCode);
                }
            }

            // Translate input text to target language
            async function translateInput(type, targetLang) {
                const input = document.getElementById(`${type}Input`);
                const text = input.value.trim();

                if (!text || !targetLang) return;

                toast('Đang dịch...');

                try {
                    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`);
                    const data = await res.json();
                    let result = '';
                    if (data[0]) data[0].forEach(d => { if (d[0]) result += d[0]; });
                    if (result && result !== text) {
                        input.value = result;
                        toast(`✅ Đã dịch sang ${targetLang.toUpperCase()}`);
                    } else {
                        toast('Không cần dịch');
                    }
                } catch (e) {
                    toast('Lỗi dịch');
                    console.error('Translation error:', e);
                }
            }

            function getSelectedLang(type) {
                return selectedCountry[type].lang || '';
            }

            // Display suggestions
            function displaySuggestions(type, keywords, script) {
                const container = document.getElementById(`${type}Suggestions`);
                const content = document.getElementById(`${type}SuggestionContent`);

                let html = '';

                // Check if any keywords exist
                const hasKeywords = Object.values(keywords).some(arr => arr.length > 0);

                if (!hasKeywords) {
                    html = '<p style="color:#94a3b8;font-size:0.8rem;">Không tìm thấy từ khóa. Thử mô tả cụ thể hơn.</p>';
                    content.innerHTML = html;
                    container.classList.add('show');
                    return;
                }

                // 1. Subjects (Main topics)
                if (keywords.subjects.length > 0) {
                    html += `
                    <div class="suggestion-group">
                        <div class="suggestion-label">🎯 Chủ thể chính</div>
                        <div class="suggestion-keywords">
                            ${keywords.subjects.slice(0, 6).map(k => `<span class="keyword-chip official" onclick="useKeyword('${type}', '${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                        </div>
                    </div>
                `;
                }

                // 2. Locations
                if (keywords.locations.length > 0) {
                    html += `
                    <div class="suggestion-group">
                        <div class="suggestion-label">📍 Địa điểm</div>
                        <div class="suggestion-keywords">
                            ${keywords.locations.slice(0, 5).map(k => `<span class="keyword-chip" onclick="useKeyword('${type}', '${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                        </div>
                    </div>
                `;
                }

                // 3. Events/Years
                if (keywords.events.length > 0) {
                    html += `
                    <div class="suggestion-group">
                        <div class="suggestion-label">📅 Năm / Sự kiện</div>
                        <div class="suggestion-keywords">
                            ${keywords.events.slice(0, 4).map(k => `<span class="keyword-chip" onclick="useKeyword('${type}', '${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                        </div>
                    </div>
                `;
                }

                // 4. Official sources
                if (keywords.official.length > 0) {
                    html += `
                    <div class="suggestion-group">
                        <div class="suggestion-label">🏢 Nguồn chính thức</div>
                        <div class="suggestion-keywords">
                            ${keywords.official.slice(0, 5).map(k => `<span class="keyword-chip" onclick="useKeyword('${type}', '${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                        </div>
                    </div>
                `;
                }

                // 5. B-roll
                if (keywords.broll.length > 0) {
                    html += `
                    <div class="suggestion-group">
                        <div class="suggestion-label">🎬 B-roll / Stock</div>
                        <div class="suggestion-keywords">
                            ${keywords.broll.slice(0, 8).map(k => `<span class="keyword-chip" onclick="useKeyword('${type}', '${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                        </div>
                    </div>
                `;
                }

                // 6. Technical terms
                if (keywords.technical.length > 0) {
                    html += `
                    <div class="suggestion-group">
                        <div class="suggestion-label">⚙️ Kỹ thuật</div>
                        <div class="suggestion-keywords">
                            ${keywords.technical.slice(0, 5).map(k => `<span class="keyword-chip" onclick="useKeyword('${type}', '${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                        </div>
                    </div>
                `;
                }

                // 7. Emotions/Mood
                if (keywords.emotions.length > 0) {
                    html += `
                    <div class="suggestion-group">
                        <div class="suggestion-label">💫 Mood / Cảm xúc</div>
                        <div class="suggestion-keywords">
                            ${keywords.emotions.slice(0, 4).map(k => `<span class="keyword-chip" onclick="useKeyword('${type}', '${escapeHtml(escapeJsString(k))}')">${escapeHtml(k)}</span>`).join('')}
                        </div>
                    </div>
                `;
                }

                // 8. Quick translations
                const mainKeyword = keywords.subjects[0] || keywords.locations[0] || '';
                if (mainKeyword) {
                    const cleanKeyword = mainKeyword.replace(/'/g, "\\'");
                    html += `
                    <div class="suggestion-group">
                        <div class="suggestion-label">🌐 Dịch đa ngôn ngữ</div>
                        <div class="suggestion-keywords">
                            <span class="keyword-chip" onclick="translateAndUse('${type}', '${cleanKeyword}', 'zh-CN')">🇨🇳 Trung</span>
                            <span class="keyword-chip" onclick="translateAndUse('${type}', '${cleanKeyword}', 'ja')">🇯🇵 Nhật</span>
                            <span class="keyword-chip" onclick="translateAndUse('${type}', '${cleanKeyword}', 'ko')">🇰🇷 Hàn</span>
                            <span class="keyword-chip" onclick="translateAndUse('${type}', '${cleanKeyword}', 'hi')">🇮🇳 Hindi</span>
                            <span class="keyword-chip" onclick="translateAndUse('${type}', '${cleanKeyword}', 'ar')">🇸🇦 Ả Rập</span>
                        </div>
                    </div>
                `;
                }

                content.innerHTML = html;
                container.classList.add('show');
            }

            // Escape HTML & single-quoted JS string literals
            function escapeHtml(str) {
                return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
            }

            function escapeJsString(str) {
                return String(str ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            }

            // Use keyword - now triggers deep dive AI analysis
            window.useKeyword = async function (type, keyword) {
                const input = document.getElementById(`${type}Input`);
                input.value = keyword;
                input.focus();
                toast(`🔍 Phân tích sâu: ${keyword}`);

                // Trigger deep dive analysis for this specific keyword
                await deepDiveAnalysis(type, keyword);
            };

            // Deep dive analysis for a specific keyword
            async function deepDiveAnalysis(type, keyword) {
                const apiKey = localStorage.getItem('geminiApiKey');
                if (!apiKey) {
                    toast('Cần API key để phân tích sâu');
                    return;
                }

                const aiSuggestions = document.getElementById('aiSuggestions');
                const aiLoading = document.getElementById('aiLoading');
                const aiContent = document.getElementById('aiSuggestionContent');

                aiSuggestions.style.display = 'block';
                aiLoading.style.display = 'flex';
                aiContent.innerHTML = '';

                const deepPrompt = `Bạn là chuyên gia nghiên cứu dự án "${keyword}". 

Hãy phân tích CHI TIẾT và cung cấp thông tin CỤ THỂ về dự án/công trình này.

Trả về JSON (chỉ JSON, không text khác):
{
  "topic": "${keyword}",
  "context": "Mô tả ngắn gọn về dự án: vị trí, quy mô, mục đích, năm hoàn thành",
  "keywords": {
    "main": ["3-5 khía cạnh chính của dự án này: giai đoạn xây dựng, công ty thi công, chi phí, etc"],
    "phases": ["Các giai đoạn cụ thể của dự án: Phase 1, Phase 2, hoặc các mốc thời gian quan trọng"],
    "companies": ["Các công ty, tổ chức tham gia: nhà thầu, nhà đầu tư, công ty kỹ thuật"],
    "impacts": ["Tác động của dự án: môi trường, kinh tế, xã hội, dân cư bị ảnh hưởng"],
    "related": ["Các dự án tương tự hoặc cạnh tranh trên thế giới"],
    "controversy": ["Tranh cãi hoặc vấn đề nổi bật: chi phí vượt mức, delay, phản đối"],
    "broll": ["5-8 từ khóa b-roll specific cho dự án này"],
    "news": ["Từ khóa tìm tin tức mới nhất về dự án"]
  }
}`;

                try {
                    let result = null;
                    const data = await callGeminiGenerateContent(apiKey, {
                        contents: [{ parts: [{ text: deepPrompt }] }],
                        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
                    });
                    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (text) {
                        const jsonMatch = text.match(/\{[\s\S]*\}/);
                        if (jsonMatch) {
                            result = JSON.parse(jsonMatch[0]);
                        }
                    }

                    aiLoading.style.display = 'none';

                    if (result) {
                        displayDeepDiveSuggestions(type, result);
                        toast('✅ Đã phân tích xong');
                    } else {
                        aiContent.innerHTML = '<p style="color:var(--text-secondary)">Không thể phân tích. Thử lại sau.</p>';
                    }
                } catch (e) {
                    aiLoading.style.display = 'none';
                    console.error(e);
                    toast('Lỗi phân tích sâu');
                }
            }

            // Display deep dive suggestions (Redesigned)
            function displayDeepDiveSuggestions(type, aiResult) {
                const content = document.getElementById('aiSuggestionContent');

                let html = `
                <div class="ai-section">
                    <div class="ai-section-title" style="color: var(--google-blue);">
                        <span>🔬</span> ${escapeHtml(aiResult.topic || 'Phân tích dự án')}
                    </div>
                    ${aiResult.context ? `
                        <div class="ai-context-box">
                            <strong>Context:</strong> ${escapeHtml(aiResult.context)}
                        </div>
                    ` : ''}

                    <div class="ai-grid">
            `;

                const categories = [
                    { key: 'main', label: '📌 Chi tiết dự án', icon: '📝' },
                    { key: 'phases', label: '📅 Các giai đoạn', icon: '⏳' },
                    { key: 'companies', label: '🏢 Công ty tham gia', icon: '🏗️' },
                    { key: 'impacts', label: '💥 Tác động', icon: '🌍' },
                    { key: 'controversy', label: '⚠️ Tranh cãi / Vấn đề', icon: '❗' },
                    { key: 'related', label: '🔗 Dự án liên quan', icon: '🤝' },
                    { key: 'broll', label: '🎬 B-roll Footage', icon: '🎥' },
                    { key: 'news', label: '📰 Tin tức & Keywords', icon: '🗞️' }
                ];

                categories.forEach(cat => {
                    const kws = aiResult.keywords?.[cat.key] || [];
                    if (kws.length > 0) {
                        html += `
                        <div class="ai-card">
                            <div class="ai-card-header">
                                <span>${cat.icon}</span> ${cat.label}
                            </div>
                            <div class="ai-card-body">
                                ${kws.map(k => `
                                    <span class="keyword-chip ai copyable" 
                                          onclick="copyKeyword(this, '${escapeHtml(escapeJsString(k))}')"
                                          title="Click to copy">
                                        ${escapeHtml(k)}
                                    </span>
                                `).join('')}
                            </div>
                        </div>
                    `;
                    }
                });

                html += `
                    </div> <!-- End grid -->
                </div>`;

                content.innerHTML = html;
            }

            // Copy keyword to clipboard
            window.copyKeyword = function (element, text) {
                navigator.clipboard.writeText(text).then(() => {
                    // Visual feedback on element
                    element.classList.add('copied');

                    // Show small toast
                    toast(`📋 Copied: "${text}"`);

                    // Reset after 1.5s
                    setTimeout(() => {
                        element.classList.remove('copied');
                    }, 1500);
                }).catch(err => {
                    console.error('Failed to copy: ', err);
                    toast('❌ Lỗi copy');
                });
            };

            // Translate and use
            window.translateAndUse = async function (type, keyword, lang) {
                const input = document.getElementById(`${type}Input`);
                toast('Đang dịch...');

                try {
                    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(keyword)}`);
                    const data = await res.json();
                    let result = '';
                    if (data[0]) data[0].forEach(d => { if (d[0]) result += d[0]; });
                    if (result) {
                        input.value = result;
                        toast(`Đã dịch: ${result}`);
                    }
                } catch (e) {
                    toast('Lỗi dịch');
                }
            };

            // Language buttons
            document.querySelectorAll('.lang-btn').forEach(btn => {
                btn.addEventListener('click', async function () {
                    const row = this.closest('.lang-row');
                    row.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
                    this.classList.add('active');

                    const lang = this.dataset.lang;
                    const input = currentTab === 'video' ? document.getElementById('videoInput') : document.getElementById('imageInput');

                    if (lang && input.value.trim()) {
                        await translate(input.value.trim(), lang, input);
                    }
                });
            });

            async function translate(text, lang, input) {
                try {
                    toast('Translating...');
                    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(text)}`);
                    const data = await res.json();
                    let result = '';
                    if (data[0]) data[0].forEach(d => { if (d[0]) result += d[0]; });
                    if (result && result !== text) {
                        input.value = result;
                        toast('Translated ✓');
                    }
                } catch (e) { toast('Translation failed'); }
            }

            // Platform count
            function updateCount() {
                const tabs = ['video', 'movie', 'image', 'ebook', 'apk', 'software', 'ai', 'wiki', 'resources', 'reverse', 'discover', 'vision'];
                tabs.forEach(t => {
                    const countEl = document.getElementById(`${t}Count`);
                    if (countEl) {
                        countEl.textContent = document.querySelectorAll(`#${t}-tab .platform input:checked`).length;
                    }
                });
            }

            document.querySelectorAll('.platform input').forEach(cb => cb.addEventListener('change', updateCount));

            window.toggleAll = function (type) {
                const cbs = document.querySelectorAll(`#${type}-tab .platform input`);
                const all = [...cbs].every(cb => cb.checked);
                cbs.forEach(cb => cb.checked = !all);
                updateCount();
            };

            // Search
            function search() {
                let input, urls, query = '';

                if (currentTab === 'video') {
                    input = document.getElementById('videoInput');
                    urls = VIDEO_URLS;
                    query = input ? input.value.trim() : '';
                } else if (currentTab === 'movie') {
                    input = document.getElementById('movieInput');
                    urls = MOVIE_URLS;
                    query = input ? input.value.trim() : '';
                } else if (currentTab === 'image') {
                    input = document.getElementById('imageInput');
                    urls = IMAGE_URLS;
                    query = input ? input.value.trim() : '';
                } else if (currentTab === 'ebook') {
                    input = document.getElementById('ebookInput');
                    urls = EBOOK_URLS;
                    query = input ? input.value.trim() : '';
                } else if (currentTab === 'apk') {
                    input = document.getElementById('apkInput');
                    urls = APK_URLS;
                    query = input ? input.value.trim() : '';
                } else if (currentTab === 'software') {
                    input = document.getElementById('softwareInput');
                    urls = SOFTWARE_URLS;
                    query = input ? input.value.trim() : '';
                } else if (currentTab === 'wiki') {
                    input = document.getElementById('wikiInput');
                    urls = WIKI_URLS;
                    query = input ? input.value.trim() : '';
                } else if (currentTab === 'resources') {
                    input = document.getElementById('resourcesInput');
                    urls = RESOURCES_URLS;
                    query = input ? input.value.trim() : '';
                } else {
                    // Reverse tab - no input needed
                    urls = REVERSE_URLS;
                }

                const selected = [];
                document.querySelectorAll(`#${currentTab}-tab .platform input:checked`).forEach(cb => selected.push(cb.dataset.p));

                if (!selected.length) {
                    // No platform selected - open default homepage (first platform in tab)
                    if (!query) {
                        const defaultHomepage = getTabDefaultHomepage();
                        if (defaultHomepage) {
                            toast('Mở trang chủ mặc định...');
                            window.open(defaultHomepage, '_blank');
                            return;
                        }
                    }
                    toast('Chọn ít nhất 1 trang');
                    return;
                }

                if (query) {
                    // Search with keyword
                    addHistory(query);
                    toast(`Tìm "${query}" trên ${selected.length} trang...`);
                    selected.forEach((p, i) => setTimeout(() => window.open(urls[p](query), '_blank'), i * 400));
                } else {
                    // No keyword - open homepages
                    toast(`Mở ${selected.length} trang chủ...`);
                    selected.forEach((p, i) => {
                        const homepage = HOMEPAGE_URLS[p] || (urls[p] ? urls[p]('') : null);
                        if (homepage) {
                            setTimeout(() => window.open(homepage, '_blank'), i * 400);
                        }
                    });
                }
            }

            document.getElementById('videoSearchBtn')?.addEventListener('click', search);
            document.getElementById('movieSearchBtn')?.addEventListener('click', search);
            document.getElementById('imageSearchBtn')?.addEventListener('click', search);
            document.getElementById('ebookSearchBtn')?.addEventListener('click', search);
            document.getElementById('apkSearchBtn')?.addEventListener('click', search);
            document.getElementById('softwareSearchBtn')?.addEventListener('click', search);
            document.getElementById('aiSearchBtn')?.addEventListener('click', search);
            document.getElementById('wikiSearchBtn')?.addEventListener('click', search);
            document.getElementById('resourcesSearchBtn')?.addEventListener('click', search);
            document.getElementById('reverseSearchBtn')?.addEventListener('click', search);
            document.getElementById('discoverSearchBtn')?.addEventListener('click', search);
            document.getElementById('videoInput')?.addEventListener('keypress', e => { if (e.key === 'Enter') search(); });
            document.getElementById('movieInput')?.addEventListener('keypress', e => { if (e.key === 'Enter') search(); });
            document.getElementById('imageInput')?.addEventListener('keypress', e => { if (e.key === 'Enter') search(); });
            document.getElementById('ebookInput')?.addEventListener('keypress', e => { if (e.key === 'Enter') search(); });
            document.getElementById('apkInput')?.addEventListener('keypress', e => { if (e.key === 'Enter') search(); });
            document.getElementById('softwareInput')?.addEventListener('keypress', e => { if (e.key === 'Enter') search(); });
            document.getElementById('wikiInput')?.addEventListener('keypress', e => { if (e.key === 'Enter') search(); });
            document.getElementById('resourcesInput')?.addEventListener('keypress', e => { if (e.key === 'Enter') search(); });

            // Direct click on platform label to open homepage (only when no query)
            document.querySelectorAll('.platform-label').forEach(label => {
                label.style.cursor = 'pointer';
                label.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    // Get current input value
                    let query = '';

                    if (currentTab === 'video') {
                        const input = document.getElementById('videoInput');
                        query = input ? input.value.trim() : '';
                    } else if (currentTab === 'movie') {
                        const input = document.getElementById('movieInput');
                        query = input ? input.value.trim() : '';
                    } else if (currentTab === 'image') {
                        const input = document.getElementById('imageInput');
                        query = input ? input.value.trim() : '';
                    } else if (currentTab === 'ebook') {
                        const input = document.getElementById('ebookInput');
                        query = input ? input.value.trim() : '';
                    } else if (currentTab === 'apk') {
                        const input = document.getElementById('apkInput');
                        query = input ? input.value.trim() : '';
                    } else if (currentTab === 'software') {
                        const input = document.getElementById('softwareInput');
                        query = input ? input.value.trim() : '';
                    } else if (currentTab === 'wiki') {
                        const input = document.getElementById('wikiInput');
                        query = input ? input.value.trim() : '';
                    } else if (currentTab === 'reverse') {
                        // Check both pasted URL and uploaded result URL
                        const urlInput = document.getElementById('imageUrlInput');
                        const resultInput = document.getElementById('resultUrl');
                        query = (urlInput && urlInput.value.trim()) || (resultInput && resultInput.value.trim()) || '';
                    }

                    // Only open homepage if NO query (if has query, must use Search button)
                    if (query) {
                        // Has query - just toggle checkbox, user must click Search
                        const checkbox = label.parentElement.querySelector('input[type="checkbox"]');
                        if (checkbox) {
                            checkbox.checked = !checkbox.checked;
                            updateCount();
                        }
                        return;
                    }

                    // No query - open homepage directly
                    const checkbox = label.parentElement.querySelector('input[type="checkbox"]');
                    const platformKey = checkbox ? checkbox.dataset.p : null;
                    if (!platformKey) return;

                    let homepage = HOMEPAGE_URLS ? HOMEPAGE_URLS[platformKey] : null;

                    // Fallback: try to generate homepage from specific URL maps if not in global HOMEPAGE_URLS
                    if (!homepage) {
                        if (RESOURCES_URLS && RESOURCES_URLS[platformKey]) homepage = RESOURCES_URLS[platformKey]('');
                        else if (VIDEO_URLS && VIDEO_URLS[platformKey]) homepage = VIDEO_URLS[platformKey]('');
                        else if (MOVIE_URLS && MOVIE_URLS[platformKey]) homepage = MOVIE_URLS[platformKey]('');
                        else if (IMAGE_URLS && IMAGE_URLS[platformKey]) homepage = IMAGE_URLS[platformKey]('');
                        else if (EBOOK_URLS && EBOOK_URLS[platformKey]) homepage = EBOOK_URLS[platformKey]('');
                        else if (APK_URLS && APK_URLS[platformKey]) homepage = APK_URLS[platformKey]('');
                        else if (SOFTWARE_URLS && SOFTWARE_URLS[platformKey]) homepage = SOFTWARE_URLS[platformKey]('');
                        else if (AI_URLS && AI_URLS[platformKey]) homepage = AI_URLS[platformKey]('');
                        else if (WIKI_URLS && WIKI_URLS[platformKey]) homepage = WIKI_URLS[platformKey]('');
                    }

                    if (homepage) {
                        window.open(homepage, '_blank');
                    }
                });
            });

            // History
            function addHistory(q) {
                history = history.filter(h => h !== q);
                history.unshift(q);
                if (history.length > 10) history.pop();
                localStorage.setItem('searchHistory', JSON.stringify(history));
                autoSyncToDrive();
                renderHistory();
            }

            function renderHistory() {
                const list = document.getElementById('historyList');
                if (!list) return;
                if (!history.length) { list.innerHTML = '<span class="empty">No recent</span>'; return; }
                list.innerHTML = history.map(q => `<span class="history-item">${escapeHtml(q)}</span>`).join('');
                list.querySelectorAll('.history-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const input = document.getElementById(`${currentTab}Input`) || document.getElementById('videoInput');
                        if (input) {
                            input.value = item.textContent;
                            input.focus();
                        }
                    });
                });
            }

            function toast(msg) {
                let t = document.querySelector('.toast');
                if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
                t.textContent = msg;
                t.classList.add('show');
                setTimeout(() => t.classList.remove('show'), 2000);
            }

            updateCount();
            renderHistory();

            // ===== IMAGE UPLOAD FOR REVERSE SEARCH =====
            const IMGBB_API_KEY = '7a7d6a0f8e6b4c5d9e8f7a6b5c4d3e2f'; // Free tier key
            let uploadedImageUrl = '';

            const uploadArea = document.getElementById('uploadArea');
            const imageFile = document.getElementById('imageFile');
            const imageUrlInput = document.getElementById('imageUrlInput');
            const uploadPreview = document.getElementById('uploadPreview');
            const previewImg = document.getElementById('previewImg');
            const uploadStatus = document.getElementById('uploadStatus');

            // Click to upload
            uploadArea.addEventListener('click', () => imageFile.click());

            // File selected
            imageFile.addEventListener('change', (e) => {
                if (e.target.files[0]) handleFile(e.target.files[0]);
            });

            // Drag and drop
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });

            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('dragover');
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
            });

            // Paste image from clipboard
            document.addEventListener('paste', (e) => {
                if (currentTab !== 'reverse') return;
                const items = e.clipboardData.items;
                for (let item of items) {
                    if (item.type.startsWith('image/')) {
                        handleFile(item.getAsFile());
                        break;
                    }
                }
            });

            // URL input
            imageUrlInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const url = imageUrlInput.value.trim();
                    if (url) {
                        uploadedImageUrl = url;
                        showPreview(url);
                        setStatus('URL đã sẵn sàng!', 'success');
                    }
                }
            });

            imageUrlInput.addEventListener('blur', () => {
                const url = imageUrlInput.value.trim();
                if (url && url.startsWith('http')) {
                    uploadedImageUrl = url;
                    showPreview(url);
                    setStatus('URL đã sẵn sàng!', 'success');
                }
            });

            // Handle file upload
            async function handleFile(file) {
                if (!file.type.startsWith('image/')) {
                    setStatus('Chỉ hỗ trợ file ảnh!', 'error');
                    return;
                }

                if (file.size > 32 * 1024 * 1024) {
                    setStatus('File quá lớn! Tối đa 32MB', 'error');
                    return;
                }

                // Show local preview & store base64 for direct Gemini Vision Inspector
                const dataUrl = await new Promise((resolve, reject) => {
                    const r = new FileReader();
                    r.onload = () => resolve(String(r.result || ''));
                    r.onerror = reject;
                    r.readAsDataURL(file);
                }).catch(() => '');
                if (dataUrl) {
                    showPreview(dataUrl);
                    const parts = dataUrl.split(',');
                    window.reverseImageBase64 = parts[1] || '';
                    window.reverseImageMimeType = file.type || 'image/png';
                }

                // Try multiple free image hosts
                setStatus('⏳ Đang upload ảnh...', '');

                // 1. Cloudflare Worker CORS proxy (custom URL or default Personal Sync Hub)
                const customWorkerUrl = (localStorage.getItem('cfWorkerUrl') || '').trim().replace(/\/+$/, '');
                const hubFallbackUrl = (window.CloudflareSync && typeof window.CloudflareSync.getHubUrl === 'function')
                    ? window.CloudflareSync.getHubUrl()
                    : '';
                const cfWorkerUrl = customWorkerUrl || hubFallbackUrl;
                if (cfWorkerUrl) {
                    try {
                        const fd = new FormData();
                        fd.append('file', file, file.name || 'image.png');
                        const headers = {};
                        if (!customWorkerUrl && window.CloudflareSync && typeof window.CloudflareSync.getAuthHeader === 'function') {
                            const auth = await window.CloudflareSync.getAuthHeader();
                            if (auth) Object.assign(headers, auth);
                        }
                        const res = await fetch(`${cfWorkerUrl}/upload`, {
                            method: 'POST',
                            headers,
                            body: fd
                        });
                        const json = await res.json();
                        if (json?.ok && json?.url && String(json.url).startsWith('https://')) {
                            uploadedImageUrl = String(json.url).trim();
                            setStatus(`✅ Upload thành công qua Worker (${json.provider || 'cors-proxy'})! Click "Open Tools".`, 'success');
                            showUrl(uploadedImageUrl);
                            return;
                        }
                    } catch (e) {
                        console.log('Cloudflare Worker upload failed, trying ImgBB/fallback...');
                    }
                }

                // 2. Optional browser-CORS-native ImgBB upload if user saved an API key
                const imgbbKey = (localStorage.getItem('imgbbApiKey') || '').trim();
                if (imgbbKey && window.reverseImageBase64) {
                    try {
                        const formData = new FormData();
                        formData.append('image', window.reverseImageBase64);
                        const response = await fetch(`https://api.imgbb.com/1/upload?expiration=3600&key=${encodeURIComponent(imgbbKey)}`, {
                            method: 'POST',
                            body: formData
                        });
                        const json = await response.json();
                        const imgUrl = json?.data?.url;
                        if (imgUrl && imgUrl.startsWith('https://')) {
                            uploadedImageUrl = imgUrl;
                            setStatus('✅ Upload thành công qua ImgBB (link 1 giờ)! Click "Open Tools".', 'success');
                            showUrl(uploadedImageUrl);
                            return;
                        }
                    } catch (e) {
                        console.log('ImgBB upload failed, trying fallback...');
                    }
                }

                // Try catbox.moe (no API key needed; may be blocked by browser CORS)
                try {
                    const formData = new FormData();
                    formData.append('reqtype', 'fileupload');
                    formData.append('fileToUpload', file);

                    const response = await fetch('https://catbox.moe/user/api.php', {
                        method: 'POST',
                        body: formData
                    });

                    const url = await response.text();

                    if (url && url.startsWith('https://')) {
                        uploadedImageUrl = url.trim();
                        setStatus('✅ Upload thành công! Click "Open Tools" để tìm kiếm.', 'success');
                        showUrl(uploadedImageUrl);
                        return;
                    }
                } catch (e) {
                    console.log('Catbox failed (CORS/network), trying litterbox...');
                }

                // Fallback: Try litterbox.catbox.moe (temporary, 1 hour)
                try {
                    const formData = new FormData();
                    formData.append('reqtype', 'fileupload');
                    formData.append('time', '1h');
                    formData.append('fileToUpload', file);

                    const response = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', {
                        method: 'POST',
                        body: formData
                    });

                    const url = await response.text();

                    if (url && url.startsWith('https://')) {
                        uploadedImageUrl = url.trim();
                        setStatus('✅ Upload thành công (link 1 giờ)! Click "Open Tools".', 'success');
                        showUrl(uploadedImageUrl);
                        return;
                    }
                } catch (e) {
                    console.log('Litterbox failed (CORS/network)');
                }

                // Final fallback: clear CORS guidance for user
                setStatus('⚠️ Host upload ẩn danh bị trình duyệt chặn CORS. Hãy dán URL ảnh trực tiếp ở ô dưới hoặc bấm "Open Tools" rồi kéo ảnh vào từng trang.', 'error');
            }

            function showPreview(src) {
                previewImg.src = src;
                uploadPreview.style.display = 'inline-block';
            }

            window.removePreview = function () {
                uploadPreview.style.display = 'none';
                previewImg.src = '';
                uploadedImageUrl = '';
                window.reverseImageBase64 = '';
                window.reverseImageMimeType = '';
                imageUrlInput.value = '';
                imageFile.value = '';
                setStatus('', '');
                hideUrl();
                const revRes = document.getElementById('reverseVisionResult');
                if (revRes) {
                    revRes.innerHTML = '';
                    revRes.style.display = 'none';
                }
            };

            function setStatus(msg, type) {
                uploadStatus.textContent = msg;
                uploadStatus.className = 'upload-status ' + type;
            }

            function showUrl(url) {
                const urlResult = document.getElementById('urlResult');
                const resultUrl = document.getElementById('resultUrl');
                resultUrl.value = url;
                urlResult.style.display = 'flex';
            }

            function hideUrl() {
                document.getElementById('urlResult').style.display = 'none';
            }

            window.copyUrl = function () {
                const resultUrl = document.getElementById('resultUrl');
                resultUrl.select();
                document.execCommand('copy');

                const btn = document.querySelector('.copy-url-btn');
                const originalText = btn.textContent;
                btn.textContent = '✅ Copied!';
                btn.classList.add('copied');

                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.classList.remove('copied');
                }, 2000);

                toast('Đã copy URL!');
            };

            // Update reverse search to use uploaded URL
            const originalReverseUrls = { ...REVERSE_URLS };

            // Override REVERSE_URLS to use uploaded image URL when available
            Object.keys(REVERSE_URLS).forEach(key => {
                const original = REVERSE_URLS[key];
                REVERSE_URLS[key] = () => {
                    if (uploadedImageUrl && uploadedImageUrl.startsWith('http')) {
                        // Tools that support URL parameter
                        const urlSupported = {
                            tineye: `https://tineye.com/search?url=${encodeURIComponent(uploadedImageUrl)}`,
                            yandexreverse: `https://yandex.com/images/search?rpt=imageview&url=${encodeURIComponent(uploadedImageUrl)}`,
                            googlereverse: `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(uploadedImageUrl)}`,
                            lenso: `https://lenso.ai/en/search-by-url?url=${encodeURIComponent(uploadedImageUrl)}`,
                            saucenao: `https://saucenao.com/search.php?url=${encodeURIComponent(uploadedImageUrl)}`,
                            iqdb: `https://iqdb.org/?url=${encodeURIComponent(uploadedImageUrl)}`,
                            trace: `https://trace.moe/?url=${encodeURIComponent(uploadedImageUrl)}`,
                            imgops: `https://imgops.com/${encodeURIComponent(uploadedImageUrl)}`,
                            // Video/YouTube tools
                            reversevideosearch: `https://www.reversevideosearch.io/?image=${encodeURIComponent(uploadedImageUrl)}`
                        };
                        return urlSupported[key] || original();
                    }
                    return original();
                };
            });

            // ========== DRAGGABLE TABS ==========
            const tabsContainer = document.getElementById('tabsWrapper');
            let draggedTab = null;

            tabsContainer.querySelectorAll('.tab').forEach(tab => {
                tab.addEventListener('dragstart', (e) => {
                    draggedTab = tab;
                    tab.classList.add('dragging');
                    e.dataTransfer.effectAllowed = 'move';
                });

                tab.addEventListener('dragend', () => {
                    tab.classList.remove('dragging');
                    draggedTab = null;
                    saveTabOrder();
                });

                tab.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    if (draggedTab && draggedTab !== tab) {
                        const rect = tab.getBoundingClientRect();
                        const midPoint = rect.left + rect.width / 2;
                        if (e.clientX < midPoint) {
                            tabsContainer.insertBefore(draggedTab, tab);
                        } else {
                            tabsContainer.insertBefore(draggedTab, tab.nextSibling);
                        }
                    }
                });
            });

            function saveTabOrder() {
                const order = [];
                tabsContainer.querySelectorAll('.tab').forEach(tab => {
                    order.push(tab.dataset.tab);
                });
                localStorage.setItem('tabOrder', JSON.stringify(order));
                autoSyncToDrive();
            }

            function loadTabOrder() {
                const order = JSON.parse(localStorage.getItem('tabOrder') || '[]');
                if (order.length > 0) {
                    order.forEach(tabId => {
                        const tab = tabsContainer.querySelector(`[data-tab="${tabId}"]`);
                        if (tab) tabsContainer.appendChild(tab);
                    });
                }
            }

            loadTabOrder();

            // Replace emoji icons with real favicons (omitting domains known to 404 on gstatic)
            const FAVICON_DOMAINS = {
                // Video - Global
                youtube: 'youtube.com',
                tiktok: 'tiktok.com',
                instagram: 'instagram.com',
                facebook: 'facebook.com',
                googlevideos: 'google.com',
                vimeo: 'vimeo.com',
                dailymotion: 'dailymotion.com',
                twitch: 'twitch.tv',
                rumble: 'rumble.com',
                // Video - China
                douyin: 'douyin.com',
                bilibili: 'bilibili.com',
                kuaishou: 'kuaishou.com',
                xiaohongshu: 'rednote.com',
                weibo: 'weibo.com',
                youku: 'youku.com',
                iqiyi: 'iqiyi.com',
                tencentvideo: 'v.qq.com',
                mangotv: 'mgtv.com',
                // Video - Stock
                pexelsvideo: 'pexels.com',
                pixabayvideo: 'pixabay.com',
                coverr: 'coverr.co',
                videezy: 'videezy.com',
                mazwai: 'mazwai.com',
                vidsplay: 'vidsplay.com',
                vecteezy: 'vecteezy.com',
                dareful: 'dareful.com',
                // Image
                googleimages: 'google.com',
                yandex: 'yandex.com',
                bingimages: 'bing.com',
                pinterest: 'pinterest.com',
                tineye: 'tineye.com',
                lenso: 'lenso.ai',
                unsplash: 'unsplash.com',
                pexels: 'pexels.com',
                pixabay: 'pixabay.com',
                freepik: 'freepik.com',
                behance: 'behance.net',
                dribbble: 'dribbble.com',
                artstation: 'artstation.com',
                baidu: 'baidu.com',
                sogou: 'sogou.com',
                huaban: 'huaban.com',
                // Ebook (annas-archive & libgen keep crisp emoji to avoid favicon 404)
                zlibrary: 'z-lib.id',
                pdfdrive: 'pdfdrive.com',
                oceanofpdf: 'oceanofpdf.com',
                gutenberg: 'gutenberg.org',
                openlibrary: 'openlibrary.org',
                standardebooks: 'standardebooks.org',
                manybooks: 'manybooks.net',
                smashwords: 'smashwords.com',
                obooko: 'obooko.com',
                epubbooks: 'epubbooks.com',
                bookboon: 'bookboon.com',
                googlebooks: 'books.google.com',
                // Movie - Global Hot
                hydrahd: 'hydrahd.cc',
                cineby: 'cineby.app',
                // Movie - Legal Free
                tubi: 'tubitv.com',
                plextv: 'plex.tv',
                plutotv: 'pluto.tv',
                rokuchannel: 'roku.com',
                peacock: 'peacocktv.com',
                freevee: 'amazon.com',
                // Movie - Database
                imdb: 'imdb.com',
                letterboxd: 'letterboxd.com',
                rottentomatoes: 'rottentomatoes.com',
                justwatch: 'justwatch.com',
                tmdb: 'themoviedb.org',
                // Movie - China
                cupfox: 'cupfox.app',
                iyf: 'iyf.tv',
                cnys: 'cnys.tv',
                olevod: 'olevod.com',
                douban: 'douban.com',
                // Movie - Russia
                hdrezka: 'hdrezka.ag',
                kinopoisk: 'kinopoisk.ru',
                ivi: 'ivi.tv',
                okko: 'okko.tv',
                kinogo: 'kinogo.cc',
                start: 'start.ru',
                // PC Software - Torrent
                fitgirl: 'fitgirl-repacks.site',
                dodi: 'dodi-repacks.site',
                steamrip: 'steamrip.com',
                // PC Software - Russia
                nnmclub: 'nnmclub.to',
                rutor: 'rutor.info',
                softportal: 'softportal.com',
                // PC Software - China
                '52pojie': '52pojie.cn',
                ghboke: 'ghxi.com',
                '423down': '423down.com',
                iplaysoft: 'iplaysoft.com',
                // Software - Additional
                piratebay: 'thepiratebay.org',
                torrentgalaxy: 'torrentgalaxy.one',
                ovagames: 'ovagames.com',
                masuit: 'masuit.com',
                getintopc: 'getintopc.com',
                filecr: 'filecr.com',
                nsaneforums: 'nsaneforums.com',
                // APK
                mobilism: 'mobilism.org',
                platinmods: 'platinmods.com',
                modyolo: 'modyolo.com',
                liteapks: 'liteapks.com',
                apkdone: 'apkdone.com',
                happymod: 'happymod.to',
                an1: 'an1.com',
                androeed: 'androeed.io',
                '5play': '5play.org',
                huluxia: 'huluxia.com',
                coolapk: 'coolapk.com',
                ddooo: 'ddooo.com',
                apkpure: 'apkpure.com',
                apkmirror: 'apkmirror.com',
                uptodown: 'uptodown.com',
                // AI
                chatgpt: 'chatgpt.com',
                claude: 'claude.ai',
                gemini: 'gemini.google.com',
                perplexity: 'perplexity.ai',
                copilot: 'copilot.com',
                grok: 'grok.com',
                poe: 'poe.com',
                you: 'you.com',
                cursor: 'cursor.com',
                replit: 'replit.com',
                codeium: 'windsurf.com',
                phind: 'phind.com',
                ernie: 'wenxin.baidu.com',
                qianwen: 'tongyi.aliyun.com',
                kimi: 'kimi.com',
                doubao: 'doubao.com',
                deepseek: 'deepseek.com',
                zhipu: 'chatglm.cn',
                midjourney: 'midjourney.com',
                dalle: 'openai.com',
                ideogram: 'ideogram.ai',
                leonardo: 'leonardo.ai',
                // Reverse
                yandexreverse: 'yandex.com',
                googlereverse: 'google.com',
                bingreverse: 'bing.com',
                copyseeker: 'copyseeker.net',
                pimeyes: 'pimeyes.com',
                reversely: 'reversely.ai',
                duplichecker: 'duplichecker.com',
                smallseotools: 'smallseotools.com',
                saucenao: 'saucenao.com',
                iqdb: 'iqdb.org',
                trace: 'trace.moe',
                baidureverse: 'baidu.com',
                sogouimage: 'sogou.com',
                '360reverse': 'so.com',
                taobaoimage: 'taobao.com',
                // Discover - Mega Directories
                fmhy: 'fmhy.net',
                rippedguide: 'ripped.guide',
                wotaku: 'wotaku.wiki',
                theindex: 'theindex.moe',
                alternativeto: 'alternativeto.net',
                // Discover - Content Discovery
                producthunt: 'producthunt.com',
                mixcom: 'mix.com',
                flipboard: 'flipboard.com',
                digg: 'digg.com',
                feedly: 'feedly.com',
                hackernews: 'news.ycombinator.com',
                // Discover - Random
                discuvver: 'discuvver.com',
                cloudhiker: 'cloudhiker.net',
                boredbutton: 'boredbutton.com',
                // Discover - AI
                futurepedia: 'futurepedia.io',
                toolify: 'toolify.ai',
                theresanai: 'theresanaiforthat.com',
                // Discover - Design
                awwwards: 'awwwards.com',
                godlywebsite: 'recent.design',
                lapaninja: 'lapa.ninja',
                // Discover - China
                hao123: 'hao123.com',
                '360nav': '360.com',
                '265nav': '265.com',
                '360ai': '360.com',
                uisdc: 'uisdc.com',
                // Discover - Russia
                yandexru: 'yandex.ru',
                dzen: 'dzen.ru',
                vk: 'vk.com',
                '2gis': '2gis.ru',
                // Encyclopedia - Global
                wikipedia: 'wikipedia.org',
                britannica: 'britannica.com',
                stanfordphil: 'stanford.edu',
                handwiki: 'handwiki.org',
                // Encyclopedia - China
                baidubaike: 'baike.baidu.com',
                zhihu: 'zhihu.com',
                sogoubaike: 'sogou.com',
                '360baike': 'so.com',
                kuaidong: 'baike.com',
                // Encyclopedia - Russia
                ruwiki: 'ruwiki.ru',
                ruwikipedia: 'wikipedia.org',
                akademik: 'academic.ru',

                // Vision - Image Description
                chatgptvision: 'chatgpt.com',
                geminivision: 'gemini.google.com',
                claudevision: 'claude.ai',
                llava: 'llava-vl.github.io',
                huggingfacecaption: 'huggingface.co',
                // Vision - Video Storyboard Global
                storyboardhero: 'storyboardhero.ai',
                adobefirefly: 'firefly.adobe.com',
                ltxstudio: 'ltx.io',
                boords: 'boords.com',
                katalist: 'katalist.ai',
                higgsfield: 'higgsfield.ai',
                // Vision - China
                qwenvl: 'tongyi.aliyun.com',
                glm4v: 'chatglm.cn',
                doubaovision: 'doubao.com',
                deepseekv: 'deepseek.com',
                // Vision - China Storyboard
                senseseko: 'sensetime.com',
                // Vision - Video Caption
                submagic: 'submagic.co',
                captionsai: 'captions.ai',
                veedio: 'veed.io',
                vmakerai: 'vmaker.com'
            };

            function replaceFavicons() {
                document.querySelectorAll('.platform input[data-p]').forEach(input => {
                    const platformKey = input.dataset.p;
                    const domain = FAVICON_DOMAINS[platformKey];
                    if (domain) {
                        const iconSpan = input.parentElement.querySelector('.platform-icon');
                        if (iconSpan) {
                            const img = document.createElement('img');
                            img.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
                            img.alt = platformKey;
                            img.className = 'platform-icon';
                            img.onerror = () => { img.replaceWith(iconSpan); };
                            iconSpan.replaceWith(img);
                        }
                    }
                });
            }

            replaceFavicons();

            // ========== NEW UX FEATURES ==========

            // Language system
            const TRANSLATIONS = {
                vi: {
                    appTitle: '🎬 Media Search Pro',
                    lblApiKey: '🤖 Gemini API Key',
                    lblGetKey: 'Lấy key miễn phí →',
                    lblEnableAI: 'Bật AI gợi ý thông minh',
                    btnSaveSettings: '💾 Lưu cài đặt',
                    btnExport: '📤 Export',
                    btnImport: '📥 Import',
                    modalTitle: 'Mở nhiều tab',
                    modalText: 'Bạn đang mở {count} trang cùng lúc. Trình duyệt có thể chặn popup.',
                    btnCancel: 'Hủy',
                    btnConfirm: 'Tiếp tục',
                    toastOpening: 'Đang mở {count} trang...',
                    toastSearch: 'Tìm {count} nền tảng...',
                    toastExported: 'Đã export cài đặt!',
                    toastImported: 'Đã import cài đặt!',
                    toastSaved: 'Đã lưu cài đặt!'
                },
                en: {
                    appTitle: '🎬 Media Search Pro',
                    lblApiKey: '🤖 Gemini API Key',
                    lblGetKey: 'Get free key →',
                    lblEnableAI: 'Enable AI smart suggestions',
                    btnSaveSettings: '💾 Save Settings',
                    btnExport: '📤 Export',
                    btnImport: '📥 Import',
                    modalTitle: 'Opening many tabs',
                    modalText: 'You are opening {count} pages at once. Browser may block popups.',
                    btnCancel: 'Cancel',
                    btnConfirm: 'Continue',
                    toastOpening: 'Opening {count} pages...',
                    toastSearch: 'Searching {count} platforms...',
                    toastExported: 'Settings exported!',
                    toastImported: 'Settings imported!',
                    toastSaved: 'Settings saved!'
                }
            };

            let currentLang = localStorage.getItem('lang') || 'vi';

            function setLanguage(lang) {
                currentLang = lang;
                localStorage.setItem('lang', lang);
                autoSyncToDrive();
                document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.lang === lang);
                });
                applyTranslations();
            }

            function applyTranslations() {
                const t = TRANSLATIONS[currentLang];
                Object.keys(t).forEach(key => {
                    const el = document.getElementById(key);
                    if (el && !key.includes('toast') && !key.includes('modal')) {
                        el.textContent = t[key];
                    }
                });
            }

            function t(key, replacements = {}) {
                let text = TRANSLATIONS[currentLang][key] || key;
                Object.keys(replacements).forEach(k => {
                    text = text.replace(`{${k}}`, replacements[k]);
                });
                return text;
            }

            // Scroll to Top
            const scrollTopBtn = document.getElementById('scrollTopBtn');

            if (scrollTopBtn) {
                window.addEventListener('scroll', () => {
                    if (window.scrollY > 300) {
                        scrollTopBtn.classList.add('visible');
                    } else {
                        scrollTopBtn.classList.remove('visible');
                    }
                });
            }

            function scrollToTop() {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            // Tab Scroll Indicator
            const tabsEl = document.getElementById('tabsContainer');
            const tabsWrapper = document.getElementById('tabsWrapper');

            if (tabsEl && tabsWrapper) {
                tabsEl.addEventListener('scroll', () => {
                    const isAtEnd = tabsEl.scrollLeft + tabsEl.clientWidth >= tabsEl.scrollWidth - 10;
                    tabsWrapper.classList.toggle('scrolled-end', isAtEnd);
                });
            }

            // Batch Warning Modal
            let pendingBatchSearch = null;

            function showBatchWarning(count, callback) {
                document.getElementById('tabCount').textContent = count;
                document.getElementById('modalTitle').textContent = t('modalTitle');
                document.getElementById('modalText').innerHTML = t('modalText', { count });
                document.getElementById('btnCancel').textContent = t('btnCancel');
                document.getElementById('btnConfirm').textContent = t('btnConfirm');
                document.getElementById('batchModal').classList.add('show');
                pendingBatchSearch = callback;
            }

            function closeBatchModal() {
                document.getElementById('batchModal').classList.remove('show');
                pendingBatchSearch = null;
            }

            function confirmBatchOpen() {
                closeBatchModal();
                if (pendingBatchSearch) {
                    pendingBatchSearch();
                }
            }

            // Override search function to add batch warning
            const originalSearch = search;
            search = function () {
                const selected = document.querySelectorAll(`#${currentTab}-tab .platform input:checked`);
                if (selected.length > 10) {
                    showBatchWarning(selected.length, () => originalSearch());
                } else {
                    originalSearch();
                }
            };

            // Rebind search buttons with new search function
            document.getElementById('videoSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('movieSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('imageSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('ebookSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('apkSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('softwareSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('aiSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('wikiSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('reverseSearchBtn')?.removeEventListener('click', originalSearch);
            document.getElementById('discoverSearchBtn')?.removeEventListener('click', originalSearch);

            document.getElementById('videoSearchBtn')?.addEventListener('click', search);
            document.getElementById('movieSearchBtn')?.addEventListener('click', search);
            document.getElementById('imageSearchBtn')?.addEventListener('click', search);
            document.getElementById('ebookSearchBtn')?.addEventListener('click', search);
            document.getElementById('apkSearchBtn')?.addEventListener('click', search);
            document.getElementById('softwareSearchBtn')?.addEventListener('click', search);
            document.getElementById('aiSearchBtn')?.addEventListener('click', search);
            document.getElementById('wikiSearchBtn')?.addEventListener('click', search);
            document.getElementById('reverseSearchBtn')?.addEventListener('click', search);
            document.getElementById('discoverSearchBtn')?.addEventListener('click', search);

            // Export/Import Settings
            function exportSettings() {
                const settings = {
                    favorites: JSON.parse(localStorage.getItem('favorites') || '[]'),
                    apiKey: localStorage.getItem('geminiApiKey') || '',
                    enableAI: localStorage.getItem('enableAI') !== 'false',
                    lang: currentLang,
                    history: JSON.parse(localStorage.getItem('searchHistory') || '[]')
                };
                const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'media-search-settings.json';
                a.click();
                URL.revokeObjectURL(url);
                toast(t('toastExported'));
            }

            function importSettings() {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.json';
                input.onchange = e => {
                    const file = e.target.files[0];
                    const reader = new FileReader();
                    reader.onload = event => {
                        try {
                            const settings = JSON.parse(event.target.result);
                            if (settings.favorites) localStorage.setItem('favorites', JSON.stringify(settings.favorites));
                            if (settings.apiKey) localStorage.setItem('geminiApiKey', settings.apiKey);
                            if (settings.enableAI !== undefined) localStorage.setItem('enableAI', settings.enableAI ? 'true' : 'false');
                            if (settings.lang) setLanguage(settings.lang);
                            if (settings.history) localStorage.setItem('searchHistory', JSON.stringify(settings.history));
                            toast(t('toastImported'));
                            location.reload();
                        } catch (err) {
                            toast('Import failed');
                        }
                    };
                    reader.readAsText(file);
                };
                input.click();
            }

            // Favorites
            let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');

            function toggleFavorite(platform) {
                const idx = favorites.indexOf(platform);
                if (idx > -1) {
                    favorites.splice(idx, 1);
                } else {
                    favorites.push(platform);
                }
                localStorage.setItem('favorites', JSON.stringify(favorites));
                updateFavoriteStars();
            }

            function updateFavoriteStars() {
                document.querySelectorAll('.fav-star').forEach(star => {
                    const platform = star.dataset.platform;
                    star.classList.toggle('active', favorites.includes(platform));
                    star.textContent = favorites.includes(platform) ? '★' : '☆';
                });
            }

            // Clear All function
            function clearAll(tabId) {
                const tab = document.getElementById(tabId + '-tab');
                if (tab) {
                    tab.querySelectorAll('.platform input:checked').forEach(cb => cb.checked = false);
                    const input = tab.querySelector('.search-input');
                    if (input) input.value = '';
                    updateCount();
                }
            }

            // Initialize on load
            document.addEventListener('DOMContentLoaded', () => {
                // Apply saved language
                const savedLang = localStorage.getItem('lang');
                if (savedLang) {
                    setLanguage(savedLang);
                }
            });

            // ========== DRAG-DROP PLATFORMS ==========
            let draggedPlatform = null;

            function initPlatformDragDrop() {
                document.querySelectorAll('.platforms').forEach(container => {
                    container.querySelectorAll('.platform').forEach(platform => {
                        platform.setAttribute('draggable', 'true');

                        platform.addEventListener('dragstart', e => {
                            // Cancel drag if clicking on the checkbox input itself
                            if (e.target.tagName === 'INPUT') {
                                e.preventDefault();
                                return;
                            }
                            draggedPlatform = platform;
                            platform.classList.add('dragging');
                            e.dataTransfer.effectAllowed = 'move';
                        });

                        platform.addEventListener('dragend', () => {
                            platform.classList.remove('dragging');
                            document.querySelectorAll('.platform.drag-over').forEach(p => p.classList.remove('drag-over'));
                            draggedPlatform = null;
                            savePlatformOrder();
                        });

                        platform.addEventListener('dragover', e => {
                            e.preventDefault();
                            if (draggedPlatform && draggedPlatform !== platform) {
                                platform.classList.add('drag-over');
                            }
                        });

                        platform.addEventListener('dragleave', () => {
                            platform.classList.remove('drag-over');
                        });

                        platform.addEventListener('drop', e => {
                            e.preventDefault();
                            platform.classList.remove('drag-over');
                            if (draggedPlatform && draggedPlatform !== platform) {
                                const container = platform.closest('.platforms');
                                const allPlatforms = [...container.querySelectorAll('.platform')];
                                const draggedIdx = allPlatforms.indexOf(draggedPlatform);
                                const targetIdx = allPlatforms.indexOf(platform);

                                if (draggedIdx < targetIdx) {
                                    platform.after(draggedPlatform);
                                } else {
                                    platform.before(draggedPlatform);
                                }

                                // Save first platform as default homepage for this tab
                                saveFirstPlatformAsDefault();
                            }
                        });
                    });
                });
            }

            // Save first platform of each section as default homepage for the tab
            function saveFirstPlatformAsDefault() {
                const tabId = currentTab + '-tab';
                const tab = document.getElementById(tabId);
                if (!tab) return;

                const firstPlatform = tab.querySelector('.section .platforms .platform input[data-p]');
                if (firstPlatform) {
                    const defaultHomepages = JSON.parse(localStorage.getItem('defaultHomepages') || '{}');
                    defaultHomepages[currentTab] = firstPlatform.dataset.p;
                    localStorage.setItem('defaultHomepages', JSON.stringify(defaultHomepages));
                    autoSyncToDrive();
                }
            }

            // Get default homepage for current tab (first platform)
            function getTabDefaultHomepage() {
                const defaultHomepages = JSON.parse(localStorage.getItem('defaultHomepages') || '{}');
                const defaultPlatformKey = defaultHomepages[currentTab];

                if (defaultPlatformKey && HOMEPAGE_URLS[defaultPlatformKey]) {
                    return HOMEPAGE_URLS[defaultPlatformKey];
                }

                // Fallback: get first platform in the tab
                const tabId = currentTab + '-tab';
                const tab = document.getElementById(tabId);
                if (tab) {
                    const firstPlatform = tab.querySelector('.section .platforms .platform input[data-p]');
                    if (firstPlatform) {
                        return HOMEPAGE_URLS[firstPlatform.dataset.p];
                    }
                }
                return null;
            }

            function savePlatformOrder() {
                const order = {};
                document.querySelectorAll('.tab-content').forEach(tab => {
                    const tabId = tab.id;
                    order[tabId] = [];
                    tab.querySelectorAll('.platforms').forEach((container, sectionIdx) => {
                        order[tabId][sectionIdx] = [];
                        container.querySelectorAll('.platform input[data-p]').forEach(input => {
                            order[tabId][sectionIdx].push(input.dataset.p);
                        });
                    });
                });
                localStorage.setItem('platformOrder', JSON.stringify(order));

                // Auto sync to Drive (debounced)
                autoSyncToDrive();
            }

            function loadPlatformOrder() {
                const saved = localStorage.getItem('platformOrder');
                if (!saved) return;

                try {
                    const order = JSON.parse(saved);
                    Object.keys(order).forEach(tabId => {
                        const tab = document.getElementById(tabId);
                        if (!tab) return;

                        const containers = tab.querySelectorAll('.platforms');
                        order[tabId].forEach((platformKeys, sectionIdx) => {
                            const container = containers[sectionIdx];
                            if (!container) return;

                            platformKeys.forEach(key => {
                                const platform = container.querySelector(`input[data-p="${key}"]`)?.closest('.platform');
                                if (platform) {
                                    container.appendChild(platform);
                                }
                            });
                        });
                    });
                } catch (e) {
                    console.error('Error loading platform order:', e);
                }

                // Keep add-custom buttons at the end
                document.querySelectorAll('.add-custom-btn').forEach(btn => {
                    btn.parentElement.appendChild(btn);
                });
            }

            // ========== CUSTOM SITES ==========
            let customSites = JSON.parse(localStorage.getItem('customSites') || '{}');

            function openAddSiteModal(tabId) {
                document.getElementById('customSiteTab').value = tabId;
                document.getElementById('customSiteName').value = '';
                document.getElementById('customSiteUrl').value = '';
                document.getElementById('customSiteSearch').value = '';
                document.querySelectorAll('#iconPicker .icon-option').forEach((btn, i) => {
                    btn.classList.toggle('selected', i === 0);
                });
                document.getElementById('addSiteModal').classList.add('show');
            }

            function closeAddSiteModal() {
                document.getElementById('addSiteModal').classList.remove('show');
            }

            function submitCustomSite(e) {
                e.preventDefault();

                const tabId = document.getElementById('customSiteTab').value;
                const name = document.getElementById('customSiteName').value.trim();
                const url = document.getElementById('customSiteUrl').value.trim();
                const searchUrl = document.getElementById('customSiteSearch').value.trim();

                if (!name || !url) return;

                // Auto-fetch favicon from URL domain
                let faviconUrl = '';
                try {
                    const domain = new URL(url).hostname;
                    faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
                } catch (e) {
                    faviconUrl = '';
                }

                // Generate unique key
                const key = 'custom_' + Date.now();

                // Save to customSites (with favicon URL instead of emoji)
                if (!customSites[tabId]) customSites[tabId] = [];
                customSites[tabId].push({ key, name, url, searchUrl, faviconUrl });
                localStorage.setItem('customSites', JSON.stringify(customSites));

                // Add to DOM
                addCustomSiteToDOM(tabId, { key, name, url, searchUrl, faviconUrl });

                closeAddSiteModal();
                toast('Đã thêm ' + name);
                updateCount();

                // Auto sync to Drive
                autoSyncToDrive();
            }

            function addCustomSiteToDOM(tabId, site) {
                const tab = document.getElementById(tabId);
                if (!tab) return;

                // Find the last platforms container or create one
                let container = tab.querySelector('.platforms');
                if (!container) return;

                // Find or create add-custom button
                let addBtn = container.querySelector('.add-custom-btn');

                const platform = document.createElement('label');
                platform.className = 'platform custom';
                platform.draggable = true;

                // Use favicon URL if available, otherwise fallback to icon emoji or default
                const iconHtml = site.faviconUrl
                    ? `<img class="platform-icon" src="${site.faviconUrl}" onerror="this.outerHTML='🌐'">`
                    : `<span class="platform-icon">${site.icon || '🌐'}</span>`;

                platform.innerHTML = `
                <input type="checkbox" data-p="${site.key}">
                <span class="platform-label">
                    ${iconHtml}${site.name}
                </span>
                <button class="delete-custom" onclick="deleteCustomSite('${tabId}', '${site.key}', event)">×</button>
            `;

                // Add HOMEPAGE_URLS entry
                if (site.url) {
                    HOMEPAGE_URLS[site.key] = site.url;
                }

                // Add search URL if provided
                if (site.searchUrl) {
                    // Add to appropriate URL object based on tab
                    const urlObj = tabId === 'video-tab' ? VIDEO_URLS :
                        tabId === 'movie-tab' ? MOVIE_URLS :
                            tabId === 'image-tab' ? IMAGE_URLS :
                                tabId === 'ebook-tab' ? EBOOK_URLS :
                                    tabId === 'apk-tab' ? APK_URLS : null;
                    if (urlObj) {
                        urlObj[site.key] = q => site.searchUrl.replace('{query}', encodeURIComponent(q));
                    }
                }

                if (addBtn) {
                    addBtn.before(platform);
                } else {
                    container.appendChild(platform);
                }

                // Reinit drag for new element
                initSinglePlatformDrag(platform);

                // Add change listener
                platform.querySelector('input').addEventListener('change', updateCount);
            }

            function initSinglePlatformDrag(platform) {
                platform.setAttribute('draggable', 'true');

                platform.addEventListener('dragstart', e => {
                    draggedPlatform = platform;
                    platform.classList.add('dragging');
                });

                platform.addEventListener('dragend', () => {
                    platform.classList.remove('dragging');
                    draggedPlatform = null;
                    savePlatformOrder();
                });

                platform.addEventListener('dragover', e => {
                    e.preventDefault();
                    if (draggedPlatform && draggedPlatform !== platform) {
                        platform.classList.add('drag-over');
                    }
                });

                platform.addEventListener('dragleave', () => {
                    platform.classList.remove('drag-over');
                });

                platform.addEventListener('drop', e => {
                    e.preventDefault();
                    platform.classList.remove('drag-over');
                    if (draggedPlatform && draggedPlatform !== platform) {
                        const container = platform.closest('.platforms');
                        platform.before(draggedPlatform);
                    }
                });
            }

            function deleteCustomSite(tabId, key, e) {
                e.preventDefault();
                e.stopPropagation();

                if (!confirm('Xóa trang web này?')) return;

                // Remove from customSites
                if (customSites[tabId]) {
                    customSites[tabId] = customSites[tabId].filter(s => s.key !== key);
                    localStorage.setItem('customSites', JSON.stringify(customSites));
                }

                // Remove from DOM
                const platform = document.querySelector(`input[data-p="${key}"]`)?.closest('.platform');
                if (platform) platform.remove();

                toast('Đã xóa');
                updateCount();

                // Auto sync to Drive
                autoSyncToDrive();
            }

            function loadCustomSites() {
                Object.keys(customSites).forEach(tabId => {
                    customSites[tabId].forEach(site => {
                        addCustomSiteToDOM(tabId, site);
                    });
                });
            }

            function addCustomButtonsToAllTabs() {
                const tabs = ['video-tab', 'movie-tab', 'image-tab', 'ebook-tab', 'apk-tab', 'software-tab', 'reverse-tab', 'vision-tab'];
                tabs.forEach(tabId => {
                    const tab = document.getElementById(tabId);
                    if (!tab) return;

                    const containers = tab.querySelectorAll('.platforms');
                    containers.forEach(container => {
                        // Check if add button already exists
                        if (container.querySelector('.add-custom-btn')) return;

                        const addBtn = document.createElement('button');
                        addBtn.className = 'add-custom-btn';
                        addBtn.innerHTML = '➕ Thêm';
                        addBtn.onclick = () => openAddSiteModal(tabId);
                        container.appendChild(addBtn);
                    });
                });
            }

            window.addCustomTool = function (tab) {
                const targetTab = String(tab || '').endsWith('-tab') ? tab : `${tab}-tab`;
                openAddSiteModal(targetTab);
            };

            // Icon picker
            document.querySelectorAll('#iconPicker .icon-option').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#iconPicker .icon-option').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                });
            });

