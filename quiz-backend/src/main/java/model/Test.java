package model;

import java.util.List;

public class Test {
    public int id;
    public String title;
    public List<Question> questions;

    public Test(int id, String title, List<Question> questions) {
        this.id = id;
        this.title = title;
        this.questions = questions;
    }
}
