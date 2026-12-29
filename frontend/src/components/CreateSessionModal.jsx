import { useEffect, useRef } from "react";
import { ArrowRight, LoaderCircle, Video } from "lucide-react";
import { PROBLEMS } from "../data/problems";

export default function CreateSessionModal({ isOpen, onClose, roomConfig, setRoomConfig, onCreateRoom, isCreating }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (isOpen && !dialog.current.open) dialog.current.showModal();
    else if (!isOpen && dialog.current.open) dialog.current.close();
  }, [isOpen]);

  return (
    <dialog ref={dialog} className="modal" aria-labelledby="create-session-title" onCancel={e => {
      e.preventDefault();
      if (!isCreating) onClose();
    }}>
      <div className="modal-box max-w-lg border border-base-300">
        <div className="feature-icon"><Video size={19} /></div>
        <h2 id="create-session-title" className="text-2xl font-semibold tracking-tight mt-4">Create interview room</h2>
        <p className="text-sm text-base-content/70 mt-1 mb-6">Choose a problem for a two-person interview.</p>
        <form onSubmit={e => { e.preventDefault(); if (!isCreating) onCreateRoom(); }}>
          <label className="text-sm block">
            Coding problem
            <select required disabled={isCreating} className="select w-full mt-2" value={roomConfig.problem} onChange={e => {
              const problem = Object.values(PROBLEMS).find(item => item.title === e.target.value);
              if (problem) setRoomConfig({ difficulty: problem.difficulty, problem: problem.title });
            }}>
              <option value="" disabled>Choose a problem</option>
              {Object.values(PROBLEMS).map(problem => <option key={problem.id} value={problem.title}>{problem.title} ({problem.difficulty})</option>)}
            </select>
          </label>
          <div className="modal-action">
            <button type="button" className="btn btn-outline" disabled={isCreating} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isCreating || !roomConfig.problem}>
              {isCreating ? <><LoaderCircle className="animate-spin" size={16} /> Creating...</> : <>Create room <ArrowRight size={16} /></>}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
