import { blankSentence } from './pick.js';
import { mountFlashcard } from './flashcard.js';
import { mountQuiz } from './quiz.js';
import { mountCloze } from './cloze.js';

export function mountExercise(kind, host, word, opts) {
  if (kind === 'quiz-en') {
    return mountQuiz(host, word, { ...opts, direction: 'en' });
  }
  if (kind === 'quiz-vi') {
    return mountQuiz(host, word, { ...opts, direction: 'vi' });
  }
  if (kind === 'cloze') {
    if (!blankSentence(word.example, word.word)) {
      return mountQuiz(host, word, { ...opts, direction: 'en' });
    }
    return mountCloze(host, word, opts);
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
