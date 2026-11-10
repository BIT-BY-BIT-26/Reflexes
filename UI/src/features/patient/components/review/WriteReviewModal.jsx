import React, { useState } from 'react';
import Modal from '../common/Modal';
import StarRating from '../common/StarRating';
import { hospitalApi } from '../../api/hospitalApi';
import { useToastStore } from '../../store/useToastStore';

export default function WriteReviewModal({ isOpen, onClose, hospitalId, initialRating = 5, initialFeedback = '', onReviewSubmitted }) {
  const { addToast } = useToastStore();
  const [rating, setRating] = useState(initialRating);
  const [feedback, setFeedback] = useState(initialFeedback);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedback.trim()) {
      addToast('Please enter your review feedback', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await hospitalApi.addReview(hospitalId, { rating, feedback });
      addToast('Thank you! Your hospital feedback has been submitted.', 'success');
      if (onReviewSubmitted) onReviewSubmitted({ rating, feedback });
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Rate Your Hospital Experience">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col items-center justify-center p-4 bg-background rounded-xl border border-border space-y-2">
          <span className="text-xs text-slate-400">Select Star Rating</span>
          <StarRating rating={rating} size="lg" interactive onChange={setRating} />
          <span className="text-xs font-mono font-bold text-amber-400">
            {rating} out of 5 Stars
          </span>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Detailed Feedback & Comments</label>
          <textarea
            rows={4}
            required
            placeholder="Share details about the OPD queue efficiency, staff courtesy, hygiene, or doctor consultation..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="w-full p-3 rounded-xl bg-background border border-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold shadow-lg shadow-blue-500/20 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Post Patient Review'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

