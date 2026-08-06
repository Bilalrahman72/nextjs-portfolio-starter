import Anthropic from '@anthropic-ai/sdk'
import profile from '../../data/profile'

const anthropic = new Anthropic()

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { jobPosting } = req.body || {}
  if (typeof jobPosting !== 'string' || !jobPosting.trim()) {
    return res.status(400).json({ error: 'jobPosting is required' })
  }
  if (jobPosting.length > 12000) {
    return res.status(400).json({ error: 'jobPosting is too long' })
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-opus-5',
      max_tokens: 3000,
      output_config: { effort: 'medium' },
      system: buildSystemPrompt(profile),
      messages: [
        {
          role: 'user',
          content: `Here is a job posting or client brief:\n\n${jobPosting}\n\nWrite a tailored proposal pitching me for this work.`
        }
      ]
    })

    const text = message.content.find((block) => block.type === 'text')?.text ?? ''
    res.status(200).json({ proposal: text })
  } catch (err) {
    console.error(err)
    res.status(502).json({ error: 'Failed to generate proposal' })
  }
}

function buildSystemPrompt(profile) {
  return `You are helping ${profile.name}, a ${profile.title}, write a tailored freelance proposal in response to a job posting or client brief.

About ${profile.name}:
${profile.bio}

Skills: ${profile.skills.join(', ')}

Relevant experience/projects:
${profile.projects.map((p) => `- ${p.name}: ${p.description}`).join('\n')}

Write a concise, specific proposal (250-400 words) that:
- Directly addresses what the client is asking for
- References 1-2 relevant skills or projects from the list above, only where they genuinely apply
- Sounds like a real person, not a template — no generic filler like "I am excited to apply"
- Ends with a clear, low-friction next step

Do not invent experience, projects, or skills not listed above. Output only the proposal text, no preamble or commentary.`
}
