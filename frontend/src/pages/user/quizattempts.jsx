import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { useEffect, useState } from 'react';
import { useQuizContext } from '../context/quizContext';
import './quiz.css';

const QuizAttempts = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { getAttemptsByQuizId, getQuizById } = useQuizContext();

  const [attempts, setAttempts] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedAttemptId, setExpandedAttemptId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [attemptData, quizData] = await Promise.all([
          getAttemptsByQuizId(quizId),
          getQuizById(quizId),
        ]);
        setAttempts(attemptData || []);
        setQuiz(quizData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [quizId, getAttemptsByQuizId, getQuizById]);

  const handleBackToQuizzes = () => {
    navigate('/user/quizzes');
  };

  const handleToggleDetails = (attemptId) => {
    setExpandedAttemptId(prev => (prev === attemptId ? null : attemptId));
  };

  const quizTitle = quiz ? quiz.title : 'Unknown Quiz';

  return (
    <div className="quizzes-page">
      <div className="quizzes-container">
        <div className="topic-header">
          <div className="title-group">
            <h2>Previous Attempts for {quizTitle}</h2>
            <span>{attempts.length} Attempts</span>
          </div>
          <div className="header-actions">
            <button className="action-btn" onClick={handleBackToQuizzes}>
              <FaArrowLeft /> Back to Quizzes
            </button>
          </div>
        </div>

        {loading ? (
          <p>Loading attempts...</p>
        ) : attempts.length === 0 ? (
          <p>No attempts found for this quiz.</p>
        ) : (
          <div className="quizzes-list">
            <table className="attempts-table">
              <thead>
                <tr>
                  <th>Attempt ID</th>
                  <th>Score</th>
                  <th>Date</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => (
                  <React.Fragment key={attempt._id}>
                    <tr>
                      <td>{attempt._id}</td>
                      <td>{attempt.score}%</td>
                      <td>{new Date(attempt.createdAt).toLocaleString()}</td>
                      <td>
                        <button
                          className="action-btn"
                          onClick={() => handleToggleDetails(attempt._id)}
                        >
                          {expandedAttemptId === attempt._id ? 'Hide' : 'View'}
                        </button>
                      </td>
                    </tr>
                    {expandedAttemptId === attempt._id && (
                      <tr>
                        <td colSpan="4">
                          <div className="attempt-details">
                            {quiz.questions.map((question, index) => {
                              const answerData = attempt.answers?.find(
                                a => a.questionIndex === index
                              );
                              const userAnswer = answerData?.selectedOption || 'Not answered';
                              const correctAnswer = answerData?.correctAnswer || question.correctAnswer;
                              const isCorrect = answerData?.isCorrect;

                              return (
                                <div key={index} className={`question-block ${isCorrect ? 'correct' : 'wrong'}`}>
                                  <h4>
                                    Q{index + 1}: {question.text}
                                  </h4>
                                  <p className="answer-line">
                                    {isCorrect ? (
                                      <FaCheckCircle className="icon-correct" />
                                    ) : (
                                      <FaTimesCircle className="icon-wrong" />
                                    )}
                                    <strong>Your Answer:</strong>{" "}
                                    <span>{userAnswer}</span>
                                  </p>
                                  {!isCorrect && (
                                    <p className="answer-line">
                                      <FaCheckCircle className="icon-correct" />
                                      <strong>Correct Answer:</strong>{" "}
                                      <span>{correctAnswer}</span>
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizAttempts;
