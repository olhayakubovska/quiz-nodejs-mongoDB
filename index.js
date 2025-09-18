import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import {
  addAnswerFromUser,
  addNewAnswer,
  deleteAnswer,
  getAnswers,
  getQuestions,
  saveUpdatedQuestions,
} from "./controller.js";

dotenv.config();

const app = express();

app.set("view engine", "ejs");
app.set("views", "views");
app.use(express.json());
app.use(express.static("public"));

app.get("/", async (req, res) => {
  res.render("index", {
    title: "Quiz",
  });
});
app.get("/questions", getQuestions);

app.delete("/questions/:id", async (req, res) => {
  const questionId = req.params.id;
  const answerId = req.query.answerId;
  const questions = await deleteAnswer(questionId, answerId);

  res.json(questions);
});

app.post("/questions/:id", async (req, res) => {
  const { id } = req.params;

  const body = req.body;
  const questions = await addNewAnswer(id, body);
  res.json(questions);
});

app.get("/answers", getAnswers);

app.post("/answersfromuser", async (req, res) => {
  await addAnswerFromUser(req.body);
});

app.put("/questions", async (req, res) => {
  const questions = req.body;
  await saveUpdatedQuestions(questions);
});

const port = process.env.PORT || 3000;
const mongoURI = process.env.MONGODB_URI;

mongoose
  .connect(mongoURI)
  .then(() => {
    app.listen(port, () => {
      console.log(`Сервер запущен на http://localhost:${port}`);
    });
  })
  .catch((err) => console.error("Ошибка подключения к MongoDB:", err));
