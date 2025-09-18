const getQuestionsFetch = async () => {
  try {
    const response = await fetch("questions");
    const data = await response.json();
    return data;
  } catch (e) {
    console.log(e);
  }
};

const addUserAnswerFetch = async (answer) => {
  try {
    const response = await fetch("/answersfromuser", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(answer),
    });

    if (!response.ok) {
      throw new Error("Failed to add question");
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error:", error);
  }
};

async function getAnswersFetch() {
  try {
    const response = await fetch("/answers");

    const answers = await response.json();
    return answers;
  } catch (e) {
    console.log(e);
  }
}

const saveNewAnswerFetch = async (idQuestion, newValue, chechBoxValue) => {
  try {
    const response = await fetch(`questions/${idQuestion}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: newValue,
        isCorrect: chechBoxValue,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to update the question");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error:", error);
  }
};

const removeAnswerFetch = async (questionId, answerId) => {
  try {
    const response = await fetch(
      `questions/${questionId}?answerId=${answerId}`,
      {
        method: "DELETE",
      }
    );

    const questions = await response.json();
    return questions;
  } catch (e) {
    console.log(e);
  }
};

const saveUpdatedQuestionFetch = async (questions) => {
  try {
    const response = await fetch("http://localhost:3000/questions", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(questions),
    });

    if (!response.ok) {
      throw new Error(`Ошибка HTTP! Статус: ${response.status}`);
    }
    const data = await response.json();
  } catch (e) {
    console.log(e);
  }
};

////////////////////////////////////

let indexQuestion = 0;
if (!sessionStorage.getItem("currentTestId")) {
  sessionStorage.setItem("currentTestId", Math.random().toString());
}
const currentTestId = sessionStorage.getItem("currentTestId");

const currentTime = new Date();

const barFn = (result) => {
  const bar = document.querySelector(".bar");

  const groupedByTestId = result.reduce((acc, item) => {
    if (!acc[item.currentTestId]) {
      acc[item.currentTestId] = [];
    }
    acc[item.currentTestId].push(item);
    return acc;
  }, {});

  for (let key in groupedByTestId) {
    const day = currentTime.getDate();
    const month = currentTime.getMonth() + 1;
    const year = currentTime.getFullYear();

    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const seconds = currentTime.getSeconds();

    const formattedDate = `${day.toString().padStart(2, "0")}.${month
      .toString()
      .padStart(2, "0")}.${year}`;
    const formattedTime = `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

    const formattedDateTime = `<div class='formatted-date-time'><div class='formatted-date'>${formattedDate}</div> <div class='formatted-time'>${formattedTime}</div></div>`;

    const wrapper = document.createElement("div");
    wrapper.classList.add("bar-wrapper");

    const answer = document.createElement("div");
    answer.classList.add("bar-answer");
    const time = document.createElement("div");

    time.innerHTML = formattedDateTime;
    wrapper.appendChild(time);
    const arr = [];

    const segmentWrapper = document.createElement("div");
    segmentWrapper.classList.add("segment-wrapper");
    groupedByTestId[key].map((item) => {
      const segment = document.createElement("div");
      segment.innerHTML = "";

      if (item.answer === true) {
        arr.push(item.answer);
        segment.classList.add("green-text");
      } else {
        segment.classList.add("red-text");
      }
      answer.innerHTML = `Верно ${arr.length} из 3`;
      segmentWrapper.appendChild(segment);
      wrapper.appendChild(segmentWrapper);
    });
    wrapper.appendChild(answer);

    bar.appendChild(wrapper);
  }
};

let existedResult = JSON.parse(localStorage.getItem("testResutBar")) || [];
barFn(existedResult);

/////

document.addEventListener("click", (event) => {
  if (event.target.dataset.start === "starttest") {
    const bar = document.querySelector(".bar");
    bar.remove();

    const mainPage = document.querySelector(".main");
    const buttons = document.querySelector(".buttons");

    buttons.remove();

    const loadQuestion = async (currentTestId, nextButt2, prevButt2) => {
      const data = await getQuestionsFetch();

      if (indexQuestion < 1) {
        prevButt.disabled = true;
      } else {
        prevButt.disabled = false;
      }

      if (indexQuestion >= data.length) {
        const answers =
          (await JSON.parse(localStorage.getItem("userAnswers"))) || [];

        const idTestFiltration = answers.filter(
          (item) => item.currentTestId === currentTestId
        );

        const answersBeforeReduce = idTestFiltration.reduce((acc, current) => {
          acc[current.questionId] = current;
          return acc;
        }, {});
        let existedResult =
          JSON.parse(localStorage.getItem("testResutBar")) || [];

        for (let key in answersBeforeReduce) {
          existedResult.push(answersBeforeReduce[key]);
        }

        localStorage.setItem("testResutBar", JSON.stringify(existedResult));

        const array = [];
        for (let key in answersBeforeReduce) {
          array.push(answersBeforeReduce[key]);
        }

        const filteredAnswer = array.filter((item) => item.answer === true);

        prevButt.remove();
        nextButt.remove();

        const container = document.querySelector(".container");

        container.innerHTML = `<div class='length'>Правильных ответов:${filteredAnswer.length}/3</div>`;

        const wrapperButtons = document.createElement("div");
        wrapperButtons.classList.add("wrapper-butt");

        const repeatButton = document.createElement("button");
        repeatButton.classList.add("repeat-button");
        repeatButton.innerHTML = "Пройти тест еще раз";

        repeatButton.addEventListener("click", (e) => {
          indexQuestion = 0;
          localStorage.removeItem("userAnswers");
          sessionStorage.removeItem("currentTestId");

          if (!sessionStorage.getItem("currentTestId")) {
            sessionStorage.setItem("currentTestId", Math.random().toString());
          }
          const currentTestId = sessionStorage.getItem("currentTestId");
          loadQuestion(currentTestId);

          const nextButt2 = document.createElement("button");
          nextButt2.textContent = "следующий вопрос";
          nextButt2.classList.add("next-question");

          const prevButt2 = document.createElement("button");
          prevButt2.textContent = "назад";
          prevButt2.classList.add("prev-butt");

          prevButt2.addEventListener("click", () => {
            if (indexQuestion > 1) {
              indexQuestion -= 2;
              loadQuestion(currentTestId);
            }
          });

          nextButt2.addEventListener("click", (e) =>
            loadQuestion(currentTestId, prevButt2, nextButt2)
          );

          mainPage.appendChild(prevButt2);
          mainPage.appendChild(nextButt2);
        });

        if (nextButt2) {
          nextButt2.remove();
        }
        if (prevButt2) {
          prevButt2.remove();
        }

        const mainPageButton = document.createElement("button");
        mainPageButton.classList.add("main-button");
        mainPageButton.innerHTML = "Вернутся на главную";
        mainPageButton.addEventListener("click", (e) => {
          e.preventDefault();
          window.location.href = "/";
        });

        wrapperButtons.appendChild(mainPageButton);
        wrapperButtons.appendChild(repeatButton);
        container.appendChild(wrapperButtons);

        return;
      }

      const currentQuestion = data[indexQuestion];
      indexQuestion++;

      const container = document.querySelector(".container");
      container.innerHTML = "";

      if (container) {
        const addedQuestion = document.createElement("div");
        addedQuestion.classList.add("add-question");
        addedQuestion.innerHTML = ` ${currentQuestion.question}`;

        container.appendChild(addedQuestion);

        currentQuestion.answers.forEach((item, index) => {
          const wrapper = document.createElement("div");
          wrapper.classList.add("wrapper");
          const radioButton = document.createElement("input");

          radioButton.type = "radio";
          radioButton.name = "question";
          radioButton.value = item.text;
          radioButton.classList.add("radio-button");

          const labelText = document.createElement("div");
          labelText.textContent = item.text;
          labelText.classList.add("label-text");

          radioButton.addEventListener("click", (e) => {
            const userAnswer = {
              currentTestId: currentTestId,
              questionId: currentQuestion._id,
              answer: item.isCorrect,
            };

            const existingAnswers =
              JSON.parse(localStorage.getItem("userAnswers")) || [];

            existingAnswers.push(userAnswer);

            localStorage.setItem(
              "userAnswers",
              JSON.stringify(existingAnswers)
            );

            sessionStorage.removeItem("currentTestId");
          });

          wrapper.appendChild(radioButton);
          wrapper.appendChild(labelText);
          container.appendChild(wrapper);
        });
      }
    };

    const nextButt = document.createElement("button");
    nextButt.textContent = "следующий вопрос";
    nextButt.classList.add("next-question");

    const prevButt = document.createElement("button");
    prevButt.textContent = "назад";
    prevButt.classList.add("prev-butt");

    prevButt.addEventListener("click", () => {
      if (indexQuestion > 1) {
        indexQuestion -= 2;
        loadQuestion(currentTestId);
      }
    });

    nextButt.addEventListener("click", (e) => loadQuestion(currentTestId));

    loadQuestion(currentTestId);

    mainPage.appendChild(prevButt);
    mainPage.appendChild(nextButt);
  }
});

document.addEventListener("click", async (event) => {
  if (event.target.dataset.edit === "edit") {
    const buttons = document.querySelector(".buttons");
    buttons.remove();
    const bar = document.querySelector(".bar");
    bar.remove();

    const container = document.querySelector(".container");
    container.innerHTML = "";

    const saveNewValueButton = document.createElement("button");
    saveNewValueButton.classList.add("save-new-value-button");
    saveNewValueButton.innerHTML = "save";

    const backButton = document.createElement("button");
    backButton.classList.add("back-button");
    backButton.innerHTML = "back";

    const questions = await getQuestionsFetch();
    renderQuestions(questions, container, saveNewValueButton, backButton);
  }
});

const renderQuestions = (
  questions,
  container,
  saveNewValueButton,
  backButton
) => {
  container.innerHTML = "";

  saveNewValueButton.addEventListener("click", async (event) => {
    container.innerHTML = "";

    renderQuestions(questions, container, saveNewValueButton, backButton);
    await saveUpdatedQuestionFetch(questions);
  });

  backButton.addEventListener("click", (event) => {
    window.location.href = "/";
  });

  const wrapperButton = document.createElement("div");
  wrapperButton.classList.add("wrap-btn");
  wrapperButton.appendChild(backButton);
  wrapperButton.appendChild(saveNewValueButton);

  questions.map((question) => {
    /*контейнер для вопроса с ответами*/
    const wrapperDiv = document.createElement("div");
    wrapperDiv.classList.add("custom-dropdown");

    /*контейнер для вопросов */
    const divListAnswers = document.createElement("div");
    divListAnswers.classList.add("div-list");

    /*кнопка показать/спрятать вопрос*/
    const toggelBtn = document.createElement("button");
    toggelBtn.innerHTML = question.question;

    toggelBtn.classList.add("toggle-btn");
    toggelBtn.addEventListener("click", (e) => {
      divListAnswers.style.display =
        divListAnswers.style.display === "none" ||
        divListAnswers.style.display === ""
          ? "block"
          : "none";
    });

    /*код для добавления нового вопроса*/
    const addNewAnswerBtn = document.createElement("button");
    addNewAnswerBtn.classList.add("add-new-answer");
    addNewAnswerBtn.innerHTML = "+";

    addNewAnswerBtn.addEventListener("click", (event) => {
      const wrapperForOneAnswer = document.createElement("div");
      wrapperForOneAnswer.classList.add("input-wrapper");

      const removeAnswerBtn = document.createElement("button");
      removeAnswerBtn.classList.add("remove-btn");
      removeAnswerBtn.innerHTML = "X";
      removeAnswerBtn.addEventListener("click", (event) => {
        wrapperForOneAnswer.remove();
        addNewAnswerBtn.disabled = false;
      });

      const newAnswerInput = document.createElement("input");
      newAnswerInput.type = "text";
      newAnswerInput.placeholder = "Добавь новый воарос...";

      const checkBox = document.createElement("input");
      checkBox.type = "checkbox";
      let chechBoxValue = false;
      checkBox.addEventListener("change", (event) => {
        chechBoxValue = event.target.checked;
      });

      addNewAnswerBtn.disabled = true;

      const saveNewAnswer = document.createElement("button");
      saveNewAnswer.innerHTML = "сохранить";
      saveNewAnswer.addEventListener("click", async (event) => {
        const inputValue = newAnswerInput.value;
        await saveNewAnswerFetch(question._id, inputValue, chechBoxValue);
     
      });

      wrapperForOneAnswer.appendChild(checkBox);
      wrapperForOneAnswer.appendChild(removeAnswerBtn);
      wrapperForOneAnswer.appendChild(newAnswerInput);
      wrapperForOneAnswer.appendChild(saveNewAnswer);
      divListAnswers.appendChild(wrapperForOneAnswer);
    });

    divListAnswers.appendChild(addNewAnswerBtn);
    /*тут заканчивается код для добавления нового вопроса*/

    /*редактировать вопрос*/
    const inputForQuestionEditing = document.createElement("input");
    inputForQuestionEditing.classList.add("question");
    inputForQuestionEditing.value = question.question;
    inputForQuestionEditing.addEventListener("input", (e) => {
      question.question = e.target.value;
    });

    renderAnswers(
      question.answers,
      divListAnswers,
      question._id,
      inputForQuestionEditing
    );

    container.appendChild(wrapperDiv);
    wrapperDiv.appendChild(toggelBtn);

    wrapperDiv.appendChild(divListAnswers);
  });

  container.appendChild(wrapperButton);
};

const renderAnswers = (
  answers,
  divListAnswers,
  questionId,
  inputForQuestionEditing
) => {
  divListAnswers.innerHTML = "";
  divListAnswers.appendChild(inputForQuestionEditing);
  const addNewAnswerBtn = document.createElement("button");
  addNewAnswerBtn.classList.add("add-new-answer");
  addNewAnswerBtn.innerHTML = "+";

  addNewAnswerBtn.addEventListener("click", () => {
    const wrapperForOneAnswer = document.createElement("div");
    wrapperForOneAnswer.classList.add("input-wrapper");

    const newAnswerInput = document.createElement("input");
    newAnswerInput.type = "text";
    newAnswerInput.placeholder = "Add new answer...";

    const checkBox = document.createElement("input");
    checkBox.type = "checkbox";
    let checkBoxValue = false;
    checkBox.addEventListener("change", (event) => {
      checkBoxValue = event.target.checked;
    });

    const saveNewAnswerBtn = document.createElement("button");
    saveNewAnswerBtn.classList.add("icon-button");
    saveNewAnswerBtn.innerHTML = `<i class="fas fa-edit"></i>`;

    saveNewAnswerBtn.addEventListener("click", async () => {
      const newAnswerText = newAnswerInput.value;

      const data = await saveNewAnswerFetch(
        questionId,
        newAnswerText,
        checkBoxValue
      );

      const updatedQuestion = data.find((q) => q._id === questionId);
      if (updatedQuestion) {
        renderAnswers(
          updatedQuestion.answers,
          divListAnswers,
          questionId,
          inputForQuestionEditing
        );
      }
    });

    const removeAnswerBtn = document.createElement("button");
    removeAnswerBtn.classList.add("remove-btn");
    removeAnswerBtn.innerHTML = "X";
    removeAnswerBtn.addEventListener("click", () => {
      wrapperForOneAnswer.remove();
    });

    wrapperForOneAnswer.appendChild(checkBox);
    wrapperForOneAnswer.appendChild(removeAnswerBtn);
    wrapperForOneAnswer.appendChild(newAnswerInput);
    wrapperForOneAnswer.appendChild(saveNewAnswerBtn);

    divListAnswers.appendChild(wrapperForOneAnswer);
  });
  divListAnswers.appendChild(addNewAnswerBtn);

  answers.map((item) => {
    const wrapperForOneAnswer = document.createElement("div");
    wrapperForOneAnswer.classList.add("input-wrapper");

    const answer = document.createElement("input");
    answer.type = "text";
    answer.value = item.text;
    answer.addEventListener("input", (e) => {
      item.text = e.target.value;
    });

    const checkBox = document.createElement("input");
    checkBox.type = "checkbox";
    checkBox.addEventListener("change", (e) => {
      item.isCorrect = e.target.checked;
    });

    const removeAnswerBtn = document.createElement("button");
    removeAnswerBtn.classList.add("remove-btn");
    removeAnswerBtn.innerHTML = "X";
    removeAnswerBtn.addEventListener("click", async () => {
      const data = await removeAnswerFetch(questionId, item._id);
      const updatedQuestion = data.find((q) => q._id === questionId);
      if (updatedQuestion) {
        renderAnswers(
          updatedQuestion.answers,
          divListAnswers,
          questionId,
          inputForQuestionEditing
        );
      }
    });

    wrapperForOneAnswer.appendChild(checkBox);
    wrapperForOneAnswer.appendChild(removeAnswerBtn);
    wrapperForOneAnswer.appendChild(answer);
    divListAnswers.appendChild(wrapperForOneAnswer);
  });
};
