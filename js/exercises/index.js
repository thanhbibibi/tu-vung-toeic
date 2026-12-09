import { mountFlashcard } from './flashcard.js';
import { mountQuiz } from './quiz.js';

export function mountExercise(kind, host, word, opts) {
  if (kind === 'quiz-en') {
    return mountQuiz(host, word, { ...opts, direction: 'en' });
  }
  if (kind === 'quiz-vi') {
    return mountQuiz(host, word, { ...opts, direction: 'vi' });
  }
  return mountFlashcard(host, word, {
    speech: opts.speech,
    autoSpeak: opts.autoSpeak,
    onRate(remembered) {
      opts.onAnswer(remembered);
      opts.onNext();
    },
  });
}
