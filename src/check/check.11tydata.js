import { ELLA, INFO, NEWS, POST, X, key } from '../../lib/examples.js'

/** What the address builder starts with for each kind. */
export default {
  builder: {
    37909: { subject: key('ben'), scope: '', context: INFO },
    37910: { subject: NEWS, scope: X, context: INFO },
    37911: { subject: ELLA, scope: X, context: '' },
    37914: { subject: POST, scope: X, context: '' },
  },
}
