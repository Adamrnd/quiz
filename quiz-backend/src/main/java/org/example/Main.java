import static spark.Spark.*;

import com.google.gson.Gson;
import dao.AnswerDao;
import dao.QuestionDao;
import dao.TestDao;
import model.Question;
import model.Test;
import dto.CreateTestRequest;
import dto.CreateResultRequest;
import dao.ResultDao;
import dto.LeaderboardEntry;
import dto.SubmitTestRequest;
import java.util.Map;


public class Main {

    public static void main(String[] args) {

        port(4567);

        before((req, res) -> {
            res.header("Access-Control-Allow-Origin", "*");
            res.header("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
            res.header("Access-Control-Allow-Headers", "Content-Type");
        });
        options("/*", (req, res) -> {
            return "OK";
        });
        Gson gson = new Gson();

        // =========================
        // GET /tests  (список тестов)
        // =========================
        get("/tests", (req, res) -> {
            res.type("application/json");
            return gson.toJson(TestDao.findAll());
        });

        // =========================================
        // GET /tests/:id  (тест + вопросы + ответы)
        // =========================================
        get("/tests/:id", (req, res) -> {
            int testId;

            try {
                testId = Integer.parseInt(req.params(":id"));
            } catch (NumberFormatException e) {
                res.status(400);
                return "Invalid test id";
            }

            String title = TestDao.findTitleById(testId);
            if (title == null) {
                res.status(404);
                return "Test not found";
            }

            var questions = QuestionDao.findByTestId(testId);
            for (Question q : questions) {
                q.answers = AnswerDao.findByQuestionId(q.id);
            }

            res.type("application/json");
            Test test = new Test(testId, title, questions);
            return gson.toJson(test);
        });

        post("/tests", (req, res) -> {
            CreateTestRequest body =
                    gson.fromJson(req.body(), CreateTestRequest.class);

            if (body == null || body.title == null || body.questions == null) {
                res.status(400);
                return "Invalid request";
            }

            int testId = TestDao.create(body.title);
            if (testId == -1) {
                res.status(500);
                return "Failed to create test";
            }

            for (var q : body.questions) {
                int questionId = QuestionDao.create(testId, q.text);

                for (var a : q.answers) {
                    AnswerDao.create(questionId, a.text, a.isCorrect);
                }
            }

            res.status(201);
            return "Test created with id = " + testId;
        });
        post("/results", (req, res) -> {
            CreateResultRequest body =
                    gson.fromJson(req.body(), CreateResultRequest.class);

            if (body == null || body.username == null) {
                res.status(400);
                return "Invalid request";
            }

            ResultDao.create(
                    body.testId,
                    body.username,
                    body.score,
                    body.total,
                    body.timeSeconds
            );

            res.status(201);
            return "Result saved";
        });
        get("/leaderboard", (req, res) -> {
            String testIdParam = req.queryParams("testId");

            if (testIdParam == null) {
                res.status(400);
                return "testId is required";
            }

            int testId = Integer.parseInt(testIdParam);

            res.type("application/json");
            return gson.toJson(ResultDao.getLeaderboard(testId));
        });
        delete("/admin/tests/:id", (req, res) -> {
            int testId = Integer.parseInt(req.params(":id"));

            AnswerDao.deleteByTestId(testId);
            QuestionDao.deleteByTestId(testId);
            ResultDao.deleteByTestId(testId);
            TestDao.delete(testId);

            return "Test deleted";
        });
        get("/admin/results", (req, res) -> {
            res.type("application/json");
            return gson.toJson(ResultDao.findAllRaw());
        });

        post("/submit", (req, res) -> {
            SubmitTestRequest body =
                    gson.fromJson(req.body(), SubmitTestRequest.class);

            if (body == null || body.username == null || body.answers == null) {
                res.status(400);
                return "Invalid request";
            }

            int score = 0;
            int total = body.answers.size();

            for (int answerId : body.answers.values()) {
                if (AnswerDao.isCorrect(answerId)) {
                    score++;
                }
            }

            ResultDao.create(
                    body.testId,
                    body.username,
                    score,
                    total,
                    body.timeSeconds
            );

            res.type("application/json");
            return gson.toJson(Map.of(
                    "score", score,
                    "total", total
            ));
        });
    }
}
