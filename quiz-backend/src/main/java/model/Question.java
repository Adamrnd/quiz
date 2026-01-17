package model;

import java.util.List;

public class Question {
    public int id;
    public String text;
    public List<Answer> answers;

    public Question(int id, String text, List<Answer> answers) {
        this.id = id;
        this.text = text;
        this.answers = answers;
    }
}
