import React, { useState } from 'react'

export interface QuizData {
  question: string;
  options: string[];
  correctAnswer: string;
  marks: string;
}

interface Props {
  onClose: () => void;
  onSave: (data: QuizData) => void;
}


const Addquiz: React.FC<Props> = ({ onClose, onSave }) => {
  const [question, setQuestion] = useState("");
  const [option1, setOption1] = useState("");
  const [option2, setOption2] = useState("");
  const [option3, setOption3] = useState("");
  const [option4, setOption4] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [marks, setMarks] = useState("");

  const handleSubmit = () => {
    const quizData: QuizData = {
      question,
      options: [option1, option2, option3, option4],
      correctAnswer,
      marks
    };
    
    if (onSave) {
      onSave(quizData);
    }
    
    onClose();
  };

  return (
     <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-md w-[600px] p-6">
        <h3 className="font-semibold mb-4">Add Question</h3>

        <input
          className="w-full border rounded-md px-3 py-2 mb-4"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Question"
        />

        <div className="grid grid-cols-2 gap-3">
          <input 
            className="border px-3 py-2 rounded" 
            value={option1}
            onChange={(e) => setOption1(e.target.value)}
            placeholder="Option 1" 
          />
          <input 
            className="border px-3 py-2 rounded" 
            value={option2}
            onChange={(e) => setOption2(e.target.value)}
            placeholder="Option 2" 
          />
          <input 
            className="border px-3 py-2 rounded" 
            value={option3}
            onChange={(e) => setOption3(e.target.value)}
            placeholder="Option 3" 
          />
          <input 
            className="border px-3 py-2 rounded" 
            value={option4}
            onChange={(e) => setOption4(e.target.value)}
            placeholder="Option 4" 
          />
          <input
            className="border px-3 py-2 rounded border-blue-400 w-full col-span-2"
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
            placeholder="Correct Answer"
          />
        </div>

        <input
          className="w-full border rounded-md px-3 py-2 mt-4"
          value={marks}
          onChange={(e) => setMarks(e.target.value)}
          placeholder="Enter Marks"
        />

        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm">
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-600 text-white rounded text-sm"
          >
            Add Quiz
          </button>
        </div>
      </div>
    </div>
 

  )
};


export default Addquiz;