package dto;

import java.util.List;

public class CreateTestRequest {
    public String title;
    public List<CreateQuestion> questions;

    public static class CreateQuestion {
        public String text;
        public List<CreateAnswer> answers;
    }

    public static class CreateAnswer {
        public String text;
        public boolean isCorrect;
    }
}
