const quizData = [
    {
        question: "What does HTML stand for?",
        a: "Hyper Text Markup Language",
        b: "Home Tool Markup Language",
        c: "Hyperlinks and Text Markup Language",
        d: "HighText Machine Language",
        correct: "a"
    },
    {
        question: "Which language is used for styling web pages?",
        a: "HTML",
        b: "JQuery",
        c: "CSS",
        d: "XML",
        correct: "c"
    },
    {
        question: "Which is not a JavaScript framework?",
        a: "React",
        b: "Angular",
        c: "Vue",
        d: "Django",
        correct: "d"
    }
];

let currentQuiz = 0;
let score = 0;

const questionEl = document.getElementById("quiz-question");
const answerEls = document.querySelectorAll(".answer");
const textA = document.querySelector(".text_option_a");
const textB = document.querySelector(".text_option_b");
const textC = document.querySelector(".text_option_c");
const textD = document.querySelector(".text_option_d");
const submitBtn = document.getElementById("submit");

function loadQuiz() {
    deselectAnswers();
    const currentQuizData = quizData[currentQuiz];
    questionEl.textContent = currentQuizData.question;
    textA.textContent = currentQuizData.a;
    textB.textContent = currentQuizData.b;
    textC.textContent = currentQuizData.c;
    textD.textContent = currentQuizData.d;
}


function deselectAnswers() {
    answerEls.forEach(answerEl => answerEl.checked = false);
}

function getSelected() {
    let answer;
    answerEls.forEach(answerEl => {
        if (answerEl.checked) {
            answer = answerEl.id.split("-")[1]; // returns 'a', 'b', 'c', or 'd'
        }
    });
    return answer;
}

submitBtn.addEventListener("click", () => {
    const answer = getSelected();
if (answer) {
    if (answer === quizData[currentQuiz].correct) {
      document.getElementById("feedback").textContent = "✅ Correct!";
      document.getElementById("feedback").style.color = "green";
      score++;
    } else {
      document.getElementById("feedback").textContent =
        `❌ Wrong! Correct answer: ${quizData[currentQuiz][quizData[currentQuiz].correct]}`;
      document.getElementById("feedback").style.color = "red";
    }

    // Move to next question after a short delay
    setTimeout(() => {
      currentQuiz++;
      if (currentQuiz < quizData.length) {
        loadQuiz();
        document.getElementById("feedback").textContent = ""; // clear feedback
      } else {
        document.querySelector(".quiz-container").innerHTML = `
          <h2>You scored ${score}/${quizData.length}</h2>
          <button onclick="location.reload()">Play Again</button>
        `;
      }
    }, 1000); // 1 second delay so users see feedback
  } else {
    alert("Please select an answer!");
  }
});

loadQuiz();
