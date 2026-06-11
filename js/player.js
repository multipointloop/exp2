/* ============================================
   音乐在线播放器 - 核心逻辑
   黄政源  24215220132
   ============================================ */

(function() {
    'use strict';

    // ==================== 歌曲数据配置 ====================
    var playlist = [
        {
            title: '晴天',
            artist: '周杰伦',
            audio: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/mp3/music0.mp3',
            video: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/mp4/video0.mp4',
            cover: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/record0.jpg'
        },
        {
            title: '夜曲',
            artist: '周杰伦',
            audio: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/mp3/music1.mp3',
            video: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/mp4/video1.mp4',
            cover: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/record1.jpg'
        },
        {
            title: '七里香',
            artist: '周杰伦',
            audio: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/mp3/music2.mp3',
            video: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/mp4/video2.mp4',
            cover: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/record2.jpg'
        },
        {
            title: '稻香',
            artist: '周杰伦',
            audio: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/mp3/music3.mp3',
            video: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/mp4/video3.mp4',
            cover: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/record3.jpg'
        }
    ];

    // 背景图片列表
    var bgImages = [
        '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/bg0.png',
        '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/bg1.png',
        '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/bg2.png',
        '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/bg3.png'
    ];

    // ==================== DOM 元素引用 ====================
    var audioPlayer    = document.getElementById('audioPlayer');
    var playBtn        = document.getElementById('playBtn');
    var playIcon       = document.getElementById('playIcon');
    var prevBtn        = document.getElementById('prevBtn');
    var nextBtn        = document.getElementById('nextBtn');
    var modeBtn        = document.getElementById('modeBtn');
    var modeIcon       = document.getElementById('modeIcon');
    var listBtn        = document.getElementById('listBtn');
    var muteBtn        = document.getElementById('muteBtn');
    var volumeIcon     = document.getElementById('volumeIcon');
    var songTitle      = document.getElementById('songTitle');
    var songArtist     = document.getElementById('songArtist');
    var currentTimeEl  = document.getElementById('currentTime');
    var totalTimeEl    = document.getElementById('totalTime');
    var progressBar    = document.getElementById('progressBar');
    var progressFill   = document.getElementById('progressFill');
    var progressThumb  = document.getElementById('progressThumb');
    var volumeSlider   = document.getElementById('volumeSlider');
    var volumeFill     = document.getElementById('volumeFill');
    var volumeThumb    = document.getElementById('volumeThumb');
    var recordDisc     = document.getElementById('recordDisc');
    var recordImg      = document.getElementById('recordImg');
    var tonearm        = document.getElementById('tonearm');
    var bgLayer        = document.getElementById('bgLayer');
    var bgDots         = document.getElementById('bgDots');
    var playlistPanel  = document.getElementById('playlistPanel');
    var playlistItems  = document.getElementById('playlistItems');
    var playlistOverlay = document.getElementById('playlistOverlay');
    var playlistClose  = document.getElementById('playlistClose');
    var mvToggle       = document.getElementById('mvToggle');
    var mvOverlay      = document.getElementById('mvOverlay');
    var mvClose        = document.getElementById('mvClose');
    var mvVideo        = document.getElementById('mvVideo');
    var mvTitle        = document.getElementById('mvTitle');

    // ==================== 状态变量 ====================
    var currentIndex = 0;           // 当前播放歌曲索引
    var isPlaying = false;          // 是否正在播放
    var isMuted = false;            // 是否静音
    var prevVolume = 0.7;           // 静音前的音量
    var playMode = 1;               // 1=顺序播放, 2=随机播放, 3=单曲循环
    var currentBg = 0;              // 当前背景索引
    var isDraggingProgress = false; // 是否正在拖动进度条
    var isDraggingVolume = false;   // 是否正在拖动音量条
    var isMVMode = false;           // 是否MV模式

    // 模式对应的图标
    var modeIcons = {
        1: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/mode1.png',
        2: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/mode2.png',
        3: '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/mode3.png'
    };

    // 模式提示文字
    var modeTips = {
        1: '顺序播放',
        2: '随机播放',
        3: '单曲循环'
    };

    // ==================== 初始化 ====================
    function init() {
        // 设置初始背景
        setBackground(0);

        // 加载第一首歌的信息
        loadSong(0);

        // 设置初始音量
        audioPlayer.volume = 0.7;
        updateVolumeUI(0.7);

        // 渲染播放列表
        renderPlaylist();

        // 绑定事件
        bindEvents();

        // 显示初始总时长（等元数据加载）
        updateTimeDisplay();
    }

    // ==================== 歌曲加载 ====================
    function loadSong(index) {
        currentIndex = index;
        var song = playlist[index];

        // 更新音频源
        audioPlayer.src = song.audio;
        audioPlayer.load();

        // 更新UI
        songTitle.textContent = song.title;
        songArtist.textContent = song.artist;
        recordImg.src = song.cover;

        // 更新唱片动画
        recordDisc.classList.remove('paused');
        if (!isPlaying) {
            recordDisc.classList.add('paused');
        }

        // 更新唱臂
        updateTonearm(false);

        // 更新播放列表高亮
        updatePlaylistActive();

        // 更新页面标题
        document.title = '🎵 ' + song.title + ' - ' + song.artist + ' | 黄政源 24215220132';

        // 重置进度
        progressFill.style.width = '0%';
        progressThumb.style.left = '0%';
        currentTimeEl.textContent = '00:00';
        totalTimeEl.textContent = '00:00';

        // 更新MV标题
        mvTitle.textContent = '🎬 ' + song.title + ' - ' + song.artist;

        // 如果之前在播放，自动播放新歌
        if (isPlaying) {
            audioPlayer.play().catch(function() {});
        }
    }

    // ==================== 播放控制 ====================
    function togglePlay() {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }

    function play() {
        var promise = audioPlayer.play();
        if (promise !== undefined) {
            promise.then(function() {
                setPlayingState(true);
            }).catch(function(err) {
                console.log('播放失败:', err);
            });
        }
    }

    function pause() {
        audioPlayer.pause();
        setPlayingState(false);
    }

    function setPlayingState(state) {
        isPlaying = state;
        if (state) {
            playIcon.src = '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/暂停.png';
            playBtn.title = '暂停';
            recordDisc.classList.remove('paused');
            updateTonearm(true);
        } else {
            playIcon.src = '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/继续播放.png';
            playBtn.title = '播放';
            recordDisc.classList.add('paused');
            updateTonearm(false);
        }
    }

    function playNext() {
        var nextIndex;
        if (playMode === 2) {
            // 随机播放
            nextIndex = getRandomIndex();
        } else {
            nextIndex = (currentIndex + 1) % playlist.length;
        }
        loadSong(nextIndex);
        if (isPlaying || playMode === 3) {
            audioPlayer.play().then(function() {
                setPlayingState(true);
            }).catch(function() {});
        }
    }

    function playPrev() {
        // 如果播放超过3秒，重新播放当前歌曲
        if (audioPlayer.currentTime > 3) {
            audioPlayer.currentTime = 0;
            if (!isPlaying) {
                play();
            }
            return;
        }

        var prevIndex;
        if (playMode === 2) {
            prevIndex = getRandomIndex();
        } else {
            prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
        }
        loadSong(prevIndex);
        if (isPlaying) {
            audioPlayer.play().then(function() {
                setPlayingState(true);
            }).catch(function() {});
        }
    }

    function getRandomIndex() {
        if (playlist.length <= 1) return 0;
        var idx;
        do {
            idx = Math.floor(Math.random() * playlist.length);
        } while (idx === currentIndex && playlist.length > 1);
        return idx;
    }

    // ==================== 进度控制 ====================
    function updateProgress() {
        if (isDraggingProgress) return;

        var currentTime = audioPlayer.currentTime;
        var duration = audioPlayer.duration;

        if (isNaN(duration) || duration === 0) {
            progressFill.style.width = '0%';
            return;
        }

        var percent = (currentTime / duration) * 100;
        progressFill.style.width = percent + '%';

        // 更新时间显示
        currentTimeEl.textContent = transTime(currentTime);
        totalTimeEl.textContent = transTime(duration);
    }

    function seekTo(e) {
        var rect = progressBar.getBoundingClientRect();
        var percent = (e.clientX - rect.left) / rect.width;
        percent = Math.max(0, Math.min(1, percent));

        var duration = audioPlayer.duration;
        if (!isNaN(duration) && duration > 0) {
            audioPlayer.currentTime = percent * duration;
        }

        progressFill.style.width = (percent * 100) + '%';
        currentTimeEl.textContent = transTime(audioPlayer.currentTime);
    }

    // ==================== 音量控制 ====================
    function setVolume(e) {
        var rect = volumeSlider.getBoundingClientRect();
        var percent = (e.clientX - rect.left) / rect.width;
        percent = Math.max(0, Math.min(1, percent));

        audioPlayer.volume = percent;
        updateVolumeUI(percent);

        if (percent === 0) {
            isMuted = true;
            updateMuteIcon();
        } else if (isMuted) {
            isMuted = false;
            prevVolume = percent;
            updateMuteIcon();
        }
    }

    function toggleMute() {
        if (isMuted) {
            // 取消静音
            isMuted = false;
            audioPlayer.volume = prevVolume > 0 ? prevVolume : 0.7;
            updateVolumeUI(audioPlayer.volume);
        } else {
            // 静音
            isMuted = true;
            prevVolume = audioPlayer.volume;
            audioPlayer.volume = 0;
            updateVolumeUI(0);
        }
        updateMuteIcon();
    }

    function updateMuteIcon() {
        if (isMuted || audioPlayer.volume === 0) {
            volumeIcon.src = '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/静音.png';
        } else {
            volumeIcon.src = '实验2-音乐播放网站所用素材/实验2-音乐播放网站所用素材/img/音量.png';
        }
    }

    function updateVolumeUI(vol) {
        volumeFill.style.width = (vol * 100) + '%';
        updateMuteIcon();
    }

    // ==================== 播放模式 ====================
    function cyclePlayMode() {
        playMode = playMode % 3 + 1; // 循环切换 1→2→3→1
        modeIcon.src = modeIcons[playMode];
        modeBtn.title = modeTips[playMode];
        modeBtn.setAttribute('data-mode', playMode);
    }

    // ==================== 背景切换 ====================
    function setBackground(index) {
        currentBg = index;
        bgLayer.style.backgroundImage = 'url("' + bgImages[index] + '")';

        // 更新底点状态
        var dots = bgDots.querySelectorAll('.bg-dot');
        dots.forEach(function(dot, i) {
            if (i === index) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    // ==================== 播放列表 ====================
    function renderPlaylist() {
        playlistItems.innerHTML = '';
        playlist.forEach(function(song, index) {
            var li = document.createElement('li');
            li.className = 'playlist-item';
            li.setAttribute('data-index', index);
            li.innerHTML =
                '<span class="playlist-item-index">' + (index + 1).toString().padStart(2, '0') + '</span>' +
                '<img class="playlist-item-thumb" src="' + song.cover + '" alt="' + song.title + '">' +
                '<div class="playlist-item-info">' +
                    '<div class="playlist-item-title">' + song.title + '</div>' +
                    '<div class="playlist-item-artist">' + song.artist + '</div>' +
                '</div>' +
                '<span class="playlist-item-playing">♪</span>';

            li.addEventListener('click', function() {
                var idx = parseInt(this.getAttribute('data-index'));
                if (idx !== currentIndex) {
                    loadSong(idx);
                    play();
                } else {
                    // 点击当前播放歌曲：跳转到开头
                    audioPlayer.currentTime = 0;
                    if (!isPlaying) play();
                }
                togglePlaylist(false);
            });

            playlistItems.appendChild(li);
        });
        updatePlaylistActive();
    }

    function updatePlaylistActive() {
        var items = playlistItems.querySelectorAll('.playlist-item');
        items.forEach(function(item, index) {
            if (index === currentIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    function togglePlaylist(forceState) {
        var isOpen;
        if (typeof forceState === 'boolean') {
            isOpen = forceState;
        } else {
            isOpen = !playlistPanel.classList.contains('open');
        }

        if (isOpen) {
            playlistPanel.classList.add('open');
            playlistOverlay.classList.add('open');
        } else {
            playlistPanel.classList.remove('open');
            playlistOverlay.classList.remove('open');
        }
    }

    // ==================== MV模式 ====================
    function toggleMV() {
        if (!isMVMode) {
            openMV();
        } else {
            closeMV();
        }
    }

    function openMV() {
        var song = playlist[currentIndex];
        mvVideo.src = song.video;
        mvVideo.load();
        mvOverlay.classList.add('open');
        isMVMode = true;

        // 暂停音频
        if (isPlaying) {
            audioPlayer.pause();
        }

        // 播放视频
        mvVideo.play().catch(function() {});

        mvToggle.style.borderColor = 'var(--primary-light)';
        mvToggle.style.color = 'var(--primary-light)';
    }

    function closeMV() {
        mvVideo.pause();
        mvVideo.currentTime = 0;
        mvVideo.src = '';
        mvOverlay.classList.remove('open');
        isMVMode = false;

        mvToggle.style.borderColor = '';
        mvToggle.style.color = '';

        // 恢复音频（如果之前在播放）
        if (isPlaying) {
            audioPlayer.currentTime = mvVideo.currentTime || audioPlayer.currentTime;
            audioPlayer.play().catch(function() {});
        }
    }

    // ==================== 唱臂动画 ====================
    function updateTonearm(playing) {
        if (playing) {
            tonearm.classList.add('playing');
        } else {
            tonearm.classList.remove('playing');
        }
    }

    // ==================== 时间格式化（来自指导书） ====================
    function transTime(value) {
        var time = '';
        var h = parseInt(String(value / 3600));
        value %= 3600;
        var m = parseInt(String(value / 60));
        var s = parseInt(String(value % 60));
        if (h > 0) {
            time = formatTime(h + ':' + m + ':' + s);
        } else {
            time = formatTime(m + ':' + s);
        }
        return time;
    }

    function formatTime(value) {
        var time = '';
        var s = String(value).split(':');
        var i = 0;
        for (; i < s.length - 1; i++) {
            time += s[i].length === 1 ? '0' + s[i] : s[i];
            time += ':';
        }
        time += s[i].length === 1 ? '0' + s[i] : s[i];
        return time;
    }

    // ==================== 事件绑定 ====================
    function bindEvents() {
        // 播放/暂停按钮
        playBtn.addEventListener('click', togglePlay);

        // 上一首/下一首
        prevBtn.addEventListener('click', playPrev);
        nextBtn.addEventListener('click', playNext);

        // 播放模式
        modeBtn.addEventListener('click', cyclePlayMode);

        // 播放列表开关
        listBtn.addEventListener('click', function() { togglePlaylist(); });
        playlistClose.addEventListener('click', function() { togglePlaylist(false); });
        playlistOverlay.addEventListener('click', function() { togglePlaylist(false); });

        // 静音按钮
        muteBtn.addEventListener('click', toggleMute);

        // 音量条 - 点击
        volumeSlider.addEventListener('click', setVolume);

        // 音量条 - 拖动
        volumeSlider.addEventListener('mousedown', function(e) {
            isDraggingVolume = true;
            setVolume(e);
            document.addEventListener('mousemove', onVolumeDrag);
            document.addEventListener('mouseup', onVolumeDragEnd);
        });

        // 进度条 - 点击
        progressBar.addEventListener('click', seekTo);

        // 进度条 - 拖动
        progressBar.addEventListener('mousedown', function(e) {
            isDraggingProgress = true;
            seekTo(e);
            document.addEventListener('mousemove', onProgressDrag);
            document.addEventListener('mouseup', onProgressDragEnd);
        });

        // 音频事件
        audioPlayer.addEventListener('timeupdate', updateProgress);
        audioPlayer.addEventListener('loadedmetadata', function() {
            totalTimeEl.textContent = transTime(audioPlayer.duration);
            currentTimeEl.textContent = '00:00';
        });
        audioPlayer.addEventListener('ended', function() {
            if (playMode === 3) {
                // 单曲循环
                audioPlayer.currentTime = 0;
                audioPlayer.play().catch(function() {});
            } else {
                playNext();
            }
        });
        audioPlayer.addEventListener('play', function() {
            setPlayingState(true);
        });
        audioPlayer.addEventListener('pause', function() {
            setPlayingState(false);
        });
        audioPlayer.addEventListener('error', function() {
            console.log('音频加载失败，尝试下一首');
            // 当前歌曲加载失败时，自动跳到下一首
            setTimeout(function() {
                if (currentIndex < playlist.length - 1 || playMode !== 1) {
                    playNext();
                }
            }, 2000);
        });

        // 背景切换点
        bgDots.querySelectorAll('.bg-dot').forEach(function(dot) {
            dot.addEventListener('click', function() {
                var index = parseInt(this.getAttribute('data-index'));
                setBackground(index);
            });
        });

        // MV相关
        mvToggle.addEventListener('click', toggleMV);
        mvClose.addEventListener('click', closeMV);
        mvOverlay.addEventListener('click', function(e) {
            if (e.target === mvOverlay) {
                closeMV();
            }
        });

        // 键盘快捷键
        document.addEventListener('keydown', function(e) {
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    togglePlay();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    if (e.ctrlKey) {
                        playPrev();
                    } else {
                        audioPlayer.currentTime = Math.max(0, audioPlayer.currentTime - 5);
                    }
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    if (e.ctrlKey) {
                        playNext();
                    } else {
                        audioPlayer.currentTime = Math.min(
                            audioPlayer.duration || Infinity,
                            audioPlayer.currentTime + 5
                        );
                    }
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    audioPlayer.volume = Math.min(1, audioPlayer.volume + 0.1);
                    updateVolumeUI(audioPlayer.volume);
                    if (audioPlayer.volume > 0 && isMuted) {
                        isMuted = false;
                        updateMuteIcon();
                    }
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    audioPlayer.volume = Math.max(0, audioPlayer.volume - 0.1);
                    updateVolumeUI(audioPlayer.volume);
                    break;
                case 'KeyM':
                    if (!e.ctrlKey && !e.altKey && !e.metaKey) {
                        toggleMute();
                    }
                    break;
                case 'KeyL':
                    if (!e.ctrlKey && !e.altKey && !e.metaKey) {
                        togglePlaylist();
                    }
                    break;
                case 'Escape':
                    if (isMVMode) closeMV();
                    if (playlistPanel.classList.contains('open')) togglePlaylist(false);
                    break;
            }
        });

        // 触摸事件支持（移动端进度条和音量条拖动）
        progressBar.addEventListener('touchstart', function(e) {
            isDraggingProgress = true;
            seekTo(e.touches[0]);
        });
        document.addEventListener('touchmove', function(e) {
            if (isDraggingProgress) {
                seekTo(e.touches[0]);
            }
            if (isDraggingVolume) {
                setVolume(e.touches[0]);
            }
        });
        document.addEventListener('touchend', function() {
            isDraggingProgress = false;
            isDraggingVolume = false;
        });
        volumeSlider.addEventListener('touchstart', function(e) {
            isDraggingVolume = true;
            setVolume(e.touches[0]);
        });
    }

    // ==================== 拖拽处理 ====================
    function onProgressDrag(e) {
        seekTo(e);
    }

    function onProgressDragEnd() {
        isDraggingProgress = false;
        document.removeEventListener('mousemove', onProgressDrag);
        document.removeEventListener('mouseup', onProgressDragEnd);
    }

    function onVolumeDrag(e) {
        setVolume(e);
    }

    function onVolumeDragEnd() {
        isDraggingVolume = false;
        document.removeEventListener('mousemove', onVolumeDrag);
        document.removeEventListener('mouseup', onVolumeDragEnd);
    }

    // ==================== 启动应用 ====================
    init();

    // 输出初始化信息
    console.log('%c🎵 音乐在线播放器已就绪 %c| %c黄政源 24215220132',
        'font-size:16px;color:#ec4141;',
        '',
        'color:#aaa;');
    console.log('%c功能：播放/暂停 | 上一首/下一首 | 播放列表 | 进度拖动 | 音量控制 | MV模式 | 背景切换 | 播放模式',
        'color:#888;');
    console.log('%c键盘快捷键：Space=播放/暂停 ←→=快进快退 ↑↓=音量 Ctrl+←→=切歌 M=静音 L=列表 Esc=关闭',
        'color:#666;font-size:11px;');

})();
