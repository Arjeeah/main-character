/** The inspector from behind, walking away down the corridor: long plain coat, scarf, one hand in his pocket. Box of 300 by 420: head top y 22, floor y 404, center x 150. */
import { g, n, path } from '../../../core/svg.ts'
import type { Sheet } from '../../../core/svg.ts'
import { flick, stroke } from '../../../core/pen.ts'
import { tone } from './kit.ts'
import type { Ink } from './kit.ts'

// Coat body without the sleeves: shoulders, hip, a hem that swings to the right, and the back vent that opens over the legs.
const BODY = 'M150 82C133 82 115 85.5 104 90C110 102 115.5 116 117.5 130C118.4 147 118.6 163 117.8 180C117 196 114.6 211 113 226C112.4 262 111.4 298 109.4 328C108.6 339 107.6 350 106.4 360'
  + 'C110.5 364 116 367 122 366.5C129 369.5 138 370.5 145 368.5Q149.5 332 150.5 292Q152.5 330 158 362C164 365.5 173 366.5 180 363C187 365.5 196 362 203 356.5C211 357 219 350 226 340C217 334 209 326 203.5 316C196 294 190.5 262 187.5 226'
  + 'C185.4 211 183 196 182.4 181C181.8 164 182.4 147 183 131C185 116 190.5 103 197 93C185 87.5 167 82 150 82z'
// Left arm: swings a little forward, so the hip hides the inside of the wrist. A small bump where the cloth bunches at the elbow.
const SLEEVE_L = 'M104 90C98 92.5 95 98.5 94.4 107C93.4 122 92.8 138 93 152C92.8 156.5 92.6 160 94.4 163.5C95.6 171 97.4 179 99 186C100.6 194 102.4 201 104 208L118 209.5C117.4 190 116.4 160 117 130C118 116 114 98 104 90z'
// Right arm: elbow out, hand in the coat pocket. It leaves a narrow gap of light next to the waist.
const SLEEVE_R = 'M197 93C203 95.5 206 101.5 206.8 110C208.2 126 209.6 142 210.4 158C210.8 163.5 211.6 168 210.4 172.5C207.6 185 202.6 198 197 209C195.6 211.8 193.6 214.6 191 216.5C189.4 217.4 187.6 217.2 186.5 216L185.6 210C186.4 206 187.4 202 187.6 199.5'
  + 'C189.6 191 191.6 182 192.6 172.5C191 158 187.4 144.5 184 132C182.4 118 186 101 197 93z'
const CUFF = 'M104 208L118 209.5L117.6 213L104.8 211.6z'
const HAND = 'M105.1 211.5C103.5 218.5 102.7 224.5 103.3 230C103.9 234.5 104.9 238.1 106.9 240.5C107.7 241.5 108.9 241.5 109.5 240.3C109.9 242.1 110.9 243.5 112.3 243.1C113.7 242.7 114.3 240.9 114.5 239.1C115.9 235.1 116.7 229.5 116.9 224.5C117.1 220 116.5 215.5 115.7 211.5z'

// Loose hair that hangs down to the scarf and ends in sharp strands, swept a little to the right by the step.
const HAIR = 'M150 22C159 22 166.5 26.5 169.6 34.5C171.6 40.5 172 47 171.2 53C170.8 60 170 68 169 76.5Q166 74 164.5 70.5Q164.5 76 163 80.5Q160.5 77 158.5 73Q158.5 79 156 84Q153.5 79.5 151.5 74.5Q150.5 79 148 82.5Q145.5 78.5 144 73.5Q143 78 140.5 81.5Q138.5 77 137.5 71.5Q136 75 133 77.5'
  + 'C131.6 70 129.8 62 128.8 53C128 47 128.4 40.5 130.4 34.5C133.5 26.5 141 22 150 22z'

// Scarf: a thick roll around the neck, one end hangs down the back and sways with the step.
const WRAP = 'M126 76C134 72 166 72 174 76C178 82 180 90 178.5 97C168 102.5 132 102.5 121.5 97C120 90 122 82 126 76z'
const END = 'M157.5 94L172.5 92C173.6 106 174.4 118 176 129C177 136 179 142 182 147.5L185 152.5L171.5 158.5C168 150 165.6 141 164 132C161.6 119 159.4 106 157.5 94z'

// Legs under the hem: the left foot is behind with its heel up (we see the sole), the right foot is planted ahead.
const LEGS = 'M127.5 340L150 340L148.6 384.5L132 384.5zM154 340L168.6 340L167.8 376C168.6 382 168.8 386 168 389.5L154.2 389.5C153.4 386 153.6 382 154.4 376z'
const HEEL = 'M133 384C133 381.6 147.4 381.6 147.4 384L147.8 391L132.6 391z'
const SOLE = 'M133 384C133 381.6 147.4 381.6 147.4 384L147.8 391C147.2 393 147.4 395 148.6 397C150.4 399.6 150.6 402 149.4 403.6C146 405.6 135 405.6 131.6 403.6C130.4 402 130.6 399.6 132.4 397C133.6 395 133.4 393 132.6 391z'

export function walker(sheet: Sheet, k: Ink): string {
  const line = (w: number, fill = 'none', stroke = k.ink) => ({ fill, stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })

  // Cast shadow: horizontal pen lines in the shape of a lens.
  let shadow = ''
  for (let i = 0; i < 9; i++) {
    const half = 55 * Math.sqrt(1 - ((i - 4) / 4.7) ** 2), shift = [3, -4, 2, -2, 5, -3, 1, -1, 2][i]
    shadow += `M${n(152 + shift - half)} ${n(391.5 + i * 2.2)}h${n(half * 2)}`
  }

  // White rim under everything, so the black figure also reads on a dark or dotted background.
  const rim = path(BODY + SLEEVE_L + SLEEVE_R + HAIR + WRAP + END + HAND + LEGS + SOLE, line(7.4, k.paper, k.paper))

  // Thin white lines on the plain black coat: centre seam, hem folds, the swing, the pocket, the left side, elbows.
  const folds = stroke(151.4, 103, 150.5, 292, 0.6, 1.3)
    + flick(122, 365, 121, 300, 2, 1.6) + flick(180, 361.5, 175, 286, -3, 1.6) + flick(203, 355, 190, 262, -6, 1.5) + stroke(199, 300, 216, 338, -2, 1.1)
    + flick(186, 207, 171, 200, -2, 1.3) + flick(186.4, 227, 183, 248, -1.5, 1.3)
    + flick(118.6, 136, 127, 160, -2, 1.3) + flick(117.8, 186, 129, 191, 1.5, 1.2)
    + flick(93.8, 157, 105, 162, 1.5, 1.3) + flick(94.8, 166, 103.5, 169, 1, 1.1)
    + flick(193.4, 171.5, 205, 165, 1.5, 1.3) + flick(193.6, 174.5, 204, 179, -1.5, 1.2)

  return g({},
    path(shadow, line(1)),
    rim,
    path(LEGS, line(2.4, k.ink)), path('M155.4 386.6h11.4', line(1.2, 'none', k.paper)),
    path(SOLE, line(1.4, k.paper)), path(SOLE, { fill: tone(sheet, k, 2, 0.6) }), path(HEEL, line(1.4, k.ink)),
    path(HAND, line(1.4, k.paper)), path('M109.5 240.3C108.7 237 108.5 233.5 108.9 230', line(1.2)), path(CUFF, line(1.2, k.paper)),
    path(SLEEVE_L + SLEEVE_R, line(2.4, k.ink)),
    path(BODY, line(4.8, 'none', k.paper)), path(BODY, line(2.4, k.ink)),
    path(folds, { fill: k.paper }),
    path(END, line(1.6, k.paper)),
    path('M182.5 148.2L169.4 153.9M180.7 145.3L167.9 150.8M165 104C166.5 116 168 128 171 140M183.4 153.2l1.6 3.6M180 154.7l1.6 3.6M176.6 156.2l1.6 3.6M173.3 157.7l1.6 3.6', line(1.2)),
    path(WRAP, line(1.6, k.paper)), path('M124 88C137 94 163 94 176 88.5M131 97.5C141 100 153 100 163 98.5', line(1.2)),
    path(HAIR, line(2.4, k.ink)),
    path(stroke(140.5, 30, 136.5, 54, 2.5, 1.6) + stroke(161.5, 30, 165.5, 48, -2, 1.2) + flick(158.5, 72.5, 160, 56, 1, 1.1) + flick(144, 73, 142, 58, -1, 1.1), { fill: k.paper }),
  )
}
