/**
 * إعدادات اللعبة والمحتوى
 */
const questionBank = [
    { q: "ما هو التعريف الشرعي للصيام؟", options: ["الإمساك عن المفطرات بنية التعبد", "الامتناع عن الأكل فقط", "الصوم من الظهر للمغرب", "الامتناع عن شرب الماء"], correct: "الإمساك عن المفطرات بنية التعبد" },
    { q: "في أي سنة هجرية فُرض صيام رمضان؟", options: ["السنة الأولى", "السنة الثانية", "السنة الثالثة", "السنة الرابعة"], correct: "السنة الثانية" },
    { q: "قال النبي ﷺ: 'أنا وكافل اليتيم في الجنة كـ...'؟", options: ["القمر والنجوم", "هاتين (وأشار بالسبابة والوسطى)", "الجبلين", "النخلتين"], correct: "هاتين (وأشار بالسبابة والوسطى)" },
    // يمكنك إضافة المزيد من الأسئلة هنا بنفس التنسيق
];

let currentLevel = 0;
let shuffledQuestions = [];
let currentQuestion = null;
let lastClickedBtn = null;
let isMuted = false;
let timerInterval;

const sounds = {
    starting: document.getElementById('Starting'),
    waiting: document.getElementById('Waiting'),
    focus: document.getElementById('Focus'),
    correct: document.getElementById('Correct'),
    wrong: document.getElementById('Wrong')
};

/**
 * دالة الخلط (Fisher-Yates Shuffle) لضمان العشوائية التامة
 */
function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex != 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

/**
 * التحكم في كتم الصوت
 */
document.getElementById('mute-toggle').addEventListener('click', function() {
    isMuted = !isMuted;
    this.innerText = isMuted ? "🔇" : "🔊";
    Object.values(sounds).forEach(s => s.muted = isMuted);
});

function stopSounds() {
    Object.values(sounds).forEach(s => { 
        s.pause(); 
        s.currentTime = 0; 
    });
}

/**
 * بدء المسابقة عند الضغط على الزر
 */
document.getElementById('begin-btn').addEventListener('click', () => {
    document.getElementById('start-screen').style.display = 'none';
    document.querySelector('.game-container').style.display = 'flex';
    document.getElementById('lifeline-container').style.display = 'block'; 
    stopSounds();
    sounds.starting.play();
    // الانتظار حتى تنتهي موسيقى البداية (7 ثوانٍ)
    setTimeout(startGame, 7000); 
});

function startGame() {
    currentLevel = 0;
    // خلط الأسئلة عند البداية
    shuffledQuestions = shuffle([...questionBank]);
    loadQuestion();
}

/**
 * تحميل السؤال وتوزيع الأجوبة عشوائياً
 */
function loadQuestion() {
    stopSounds();
    sounds.waiting.play();
    
    currentQuestion = shuffledQuestions[currentLevel];
    document.getElementById("question-text").innerText = currentQuestion.q;
    
    // خلط الخيارات لهذا السؤال تحديداً
    const randomizedOptions = shuffle([...currentQuestion.options]);
    
    const buttons = document.querySelectorAll(".answer-btn");
    lastClickedBtn = null;

    buttons.forEach((btn, index) => {
        // إعادة ضبط الأزرار
        btn.classList.remove("focused", "correct-blink", "wrong-blink", "hidden-answer");
        btn.style.pointerEvents = "auto";
        
        const label = btn.querySelector(".label");
        const text = btn.querySelector(".ans-text");
        
        if (label) label.style.visibility = "visible";
        
        // وضع النص المخلط
        text.innerText = randomizedOptions[index];
        
        // ربط الضغط بالتحقق
        btn.onclick = () => handleButtonClick(btn, randomizedOptions[index]);
    });

    updateSidebar();
}

/**
 * وسيلة مساعدة: حذف إجابتين (المضمون فقط)
 */
document.getElementById('fifty-fifty').addEventListener('click', function() {
    const buttons = Array.from(document.querySelectorAll(".answer-btn"));
    let removed = 0;
    
    // نخلط الأزرار قبل الحذف لكي لا يحذف دائماً نفس المواقع
    const randomOrderBtns = shuffle([...buttons]);

    randomOrderBtns.forEach(btn => {
        const textElement = btn.querySelector(".ans-text");
        const labelElement = btn.querySelector(".label");
        
        if (textElement.innerText !== currentQuestion.correct && removed < 2 && textElement.innerText !== "") {
            textElement.innerText = ""; // حذف المضمون فقط
            if (labelElement) labelElement.style.visibility = "hidden";
            btn.style.pointerEvents = "none";
            removed++;
        }
    });
    this.disabled = true;
    this.style.opacity = "0.3";
});

/**
 * وسيلة مساعدة: الاتصال بصديق (نافذة شفافة + انتظار 30 ثانية)
 */
document.getElementById('call-friend').addEventListener('click', function() {
    const modal = document.getElementById('friend-modal');
    const timerDisplay = document.getElementById('timer-circle');
    const adviceDisplay = document.getElementById('friend-advice');
    let timeLeft = 30;

    modal.style.display = 'flex';
    this.disabled = true;
    this.style.opacity = "0.3";

    adviceDisplay.innerText = "أهلاً بك! أنا أسمعك، اقرأ لي السؤال والخيارات بسرعة...";

    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft;
        
        if (timeLeft === 22) adviceDisplay.innerText = "اممم.. سؤال دقيق.. أعد علي الخيارات مرة أخرى؟";
        if (timeLeft === 10) adviceDisplay.innerText = "الوقت يداهمنا! استعن بقلبك واختر الإجابة..";

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            modal.style.display = 'none';
        }
    }, 1000);
});

document.getElementById('close-modal').onclick = () => {
    clearInterval(timerInterval);
    document.getElementById('friend-modal').style.display = 'none';
};

/**
 * التعامل مع اختيار الجواب (تأكيد الاختيار)
 */
function handleButtonClick(btn, selectedOption) {
    if (selectedOption === "") return; 

    if (lastClickedBtn === btn) {
        checkAnswer(selectedOption, btn);
    } else {
        stopSounds();
        sounds.focus.play();
        document.querySelectorAll(".answer-btn").forEach(b => b.classList.remove("focused"));
        btn.classList.add("focused");
        lastClickedBtn = btn;
    }
}

/**
 * التحقق من صحة الجواب
 */
function checkAnswer(selected, btn) {
    const isCorrect = (selected === currentQuestion.correct);
    const allButtons = document.querySelectorAll(".answer-btn");
    
    allButtons.forEach(b => b.style.pointerEvents = "none");
    stopSounds();

    if (isCorrect) {
        sounds.correct.play();
        btn.classList.replace("focused", "correct-blink");
        setTimeout(() => {
            currentLevel++;
            if (currentLevel < 15 && currentLevel < shuffledQuestions.length) {
                loadQuestion();
            } else {
                alert("تهانينا! فزت بالمليون مع جمعية البشائر!");
                location.reload();
            }
        }, 4000);
    } else {
        sounds.wrong.play();
        btn.classList.replace("focused", "wrong-blink");
        // إظهار الإجابة الصحيحة للاعب
        allButtons.forEach(b => {
            if(b.querySelector(".ans-text").innerText === currentQuestion.correct) {
                b.classList.add("correct-blink");
            }
        });
        setTimeout(() => {
            alert("للأسف إجابة خاطئة.. حظاً موفقاً في المرة القادمة!");
            location.reload();
        }, 4000);
    }
}

/**
 * تحديث القائمة الجانبية للمبالغ
 */
function updateSidebar() {
    const listItems = Array.from(document.querySelectorAll("#money-list li")).reverse();
    listItems.forEach(li => li.classList.remove("active"));
    if(listItems[currentLevel]) {
        listItems[currentLevel].classList.add("active");
    }
}