import Answer from "./model/Answers.js";
import Question from "./model/Question.js";

async function getQuestions(req, res) {
  const questions = await Question.find();
  res.json(questions);
}

async function addAnswerFromUser(newAnswer) {
  await Answer.create(newAnswer);
}

async function getAnswers(req, res) {
  const answers = await Answer.find();
  res.json(answers);
}

async function addNewAnswer(idQuestion, newAnswer) {
  try {
    await Question.findOneAndUpdate(
      { _id: idQuestion },
      { $push: { answers: newAnswer } }
    );

    const questions = await Question.find();
    return questions;
  } catch (e) {
    console.log(e);
  }
}

async function deleteAnswer(questionId, answerId) {
  try {
    await Question.updateOne(
      { _id: questionId },
      { $pull: { answers: { _id: answerId } } }
    );

    const questions = await Question.find();

    return questions;
  } catch (error) {
    console.error("Ошибка при удалении ответа:", error);
    throw new Error("Ошибка при удалении ответа");
  }
}

async function saveUpdatedQuestions(questions) {
  try {
    for (const question of questions) {
      await Question.updateOne(
        { _id: question._id },
        { $set: { question: question.question, answers: question.answers } }
      );
    }
  } catch (error) {
    console.error("Ошибка при обновлении вопросов:", error);
  }
}

export {
  getQuestions,
  addAnswerFromUser,
  getAnswers,
  addNewAnswer,
  deleteAnswer,
  saveUpdatedQuestions,
};
