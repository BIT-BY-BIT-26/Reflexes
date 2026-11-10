import React from 'react';
import StarRating from '../common/StarRating';
import { User, MessageSquare } from 'lucide-react';

export default function ReviewList({ reviews = [], onWriteReviewClick, hasReviewed = false }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-display font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-accentBlue" />
          <span>Patient Reviews & Testimonials</span>
          <span className="text-xs font-mono text-slate-400">({reviews.length})</span>
        </h3>

        <button
          onClick={onWriteReviewClick}
          className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-semibold transition-colors"
        >
          {hasReviewed ? 'Edit My Review' : 'Write a Review'}
        </button>
      </div>

      {reviews.length === 0 ? (
        <div className="p-8 text-center rounded-xl bg-card border border-border text-slate-400 space-y-2">
          <MessageSquare className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm">No reviews yet for this hospital.</p>
          <p className="text-xs text-slate-500">Be the first patient to share your consultation experience!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev, index) => {
            const author = rev.patient?.name || rev.user?.name || 'Verified Patient';
            const dateStr = rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Recent';

            return (
              <div key={rev._id || index} className="p-4 rounded-xl bg-card border border-border space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-blue-900/30 border border-blue-500/20 flex items-center justify-center text-accentBlue text-xs font-bold">
                      {author[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{author}</div>
                      <div className="text-[10px] text-slate-500">{dateStr}</div>
                    </div>
                  </div>

                  <StarRating rating={rev.rating || 5} size="sm" />
                </div>

                <p className="text-xs text-slate-300 leading-relaxed pt-1">
                  {rev.feedback}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

