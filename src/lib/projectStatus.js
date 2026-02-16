import { loadTestChecklist } from './testChecklist.js'
import { loadSteps } from './steps.js'
import { loadFinalSubmission, isValidUrl } from './finalSubmission.js'

export function computeProjectStatus() {
  const tests = loadTestChecklist()
  const allTestsPassed =
    tests.length > 0 && tests.every((item) => item.done)

  const steps = loadSteps()
  const allStepsCompleted =
    steps.length > 0 && steps.every((step) => step.done)

  const proof = loadFinalSubmission()
  const links = [
    proof.lovableProjectUrl,
    proof.githubUrl,
    proof.liveUrl,
  ]
  const hasAllProofLinks = links.every((url) => isValidUrl(url))

  const shipped =
    allTestsPassed && allStepsCompleted && hasAllProofLinks

  return {
    status: shipped ? 'Shipped' : 'In Progress',
    allTestsPassed,
    allStepsCompleted,
    hasAllProofLinks,
  }
}

