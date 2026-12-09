import { ScreenHeader } from '../components/ScreenHeader';
import { useQuestionBank } from '../hooks/useQuestionBank';

export function AboutScreen() {
  const { all } = useQuestionBank();
  return (
    <>
      <ScreenHeader title="About" back="#/settings" />
      <main className="screen" id="main">
        <section className="card prose">
          <h2 className="card__title">MO Permit Prep</h2>
          <p>
            <strong>Questions are based on the Missouri Driver Guide (August 2026). Always check the current guide at{' '}
            <a className="link" href="https://dor.mo.gov" target="_blank" rel="noopener noreferrer">dor.mo.gov</a>.</strong>
          </p>
          <p>
            This is a study aid, not the official test. It isn’t made by or connected with the Missouri Department of Revenue. Laws
            and the test can change.
          </p>
          <p>
            The real Class F knowledge test has 25 questions and you need 20 right to pass. This app has {all.length} practice
            questions, each with the guide page where the answer is.
          </p>
          <p>Road sign pictures are simple drawings made for this app to help you study. They aren’t official sign artwork.</p>
          <p>Your progress is saved only on this device. The app works offline once it has loaded.</p>
        </section>
      </main>
    </>
  );
}
