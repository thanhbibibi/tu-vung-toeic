import { blankSentence } from './pick.js';
import { mountFlashcard } from './flashcard.js';
import { mountQuiz } from './quiz.js';
import { mountCloze } from './cloze.js';
import { mountListen } from './listen.js';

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
  if (kind === 'listen') {
    let currentCleanup = null;
    let cleaned = false;
    currentCleanup = mountListen(host, word, {
      speech: opts.speech,
      onAnswer: opts.onAnswer,
      onNext: opts.onNext,
      onCantHear() {
        if (cleaned) return;
        if (currentCleanup) {
          currentCleanup();
          currentCleanup = null;
        }
        currentCleanup = mountExercise('cloze', host, word, opts);
      },
    });
    return () => {
      cleaned = true;
      if (currentCleanup) {
        currentCleanup();
        currentCleanup = null;
      }
    };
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
