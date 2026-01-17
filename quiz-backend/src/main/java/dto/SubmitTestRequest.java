package dto;

import java.util.Map;

public class SubmitTestRequest {
    public int testId;
    public String username;
    public Map<Integer, Integer> answers;
    public int timeSeconds;
}
