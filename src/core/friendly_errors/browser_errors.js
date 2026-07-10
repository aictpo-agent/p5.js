// Different browsers may use different error strings for the same error.
// Extracting info from them is much easier and cleaner if we have a predefined
// lookup against which we try and match the errors obtained from the browser,
// classify them into types and extract the required information. The contents
// of this file serve as that lookup. The FES can use this to give a simplified
// explanation for all kinds of errors.
const strings = {
  ReferenceError: [
    {
      msg: '{{}} is not defined',
      type: 'NOTDEFINED',
      browser: 'all'
    },
    {
      msg: "Can't find variable: {{}}",
      type: 'NOTDEFINED',
      browser: 'Safari'
    },
    {
      msg: "Cannot access '{{}}' before initialization",
      type: 'CANNOTACCESS',
      browser: 'Chrome'
    },
    {
      msg: "can't access lexical declaration {{.}} before initialization",
      type: 'CANNOTACCESS',
      browser: 'Firefox'
    },
    {
      msg: 'Cannot access uninitialized variable.',
      type: 'CANNOTACCESS',
      browser: 'Safari'
    }
  ],
  SyntaxError: [
    {
      msg: 'illegal character',
      type: 'INVALIDTOKEN',
      browser: 'Firefox'
    },
    {
      msg: 'Invalid character',
      type: 'INVALIDTOKEN',
      browser: 'Safari'
    },
    {
      msg: 'Invalid or unexpected token',
      type: 'INVALIDTOKEN',
      browser: 'Chrome'
    },
    {
      msg: "Unexpected token '{{.}}'",
      type: 'UNEXPECTEDTOKEN',
      browser: 'Chrome'
    },
    {
      msg: "expected {{.}}, got '{{.}}'",
      type: 'UNEXPECTEDTOKEN',
      browser: 'Chrome'
    },
    {
      msg: "Identifier '{{}}' has already been declared",
      type: 'REDECLAREDVARIABLE',
      browser: 'Chrome'
    },
    {
      msg: 'redeclaration of {{.}}',
      type: 'REDECLAREDVARIABLE',
      browser: 'Firefox'
    },
    {
      msg: "Cannot declare a {} variable twice: '{{}}'.",
      type: 'REDECLAREDVARIABLE',
      browser: 'Safari'
    },
    {
      msg: 'Missing initializer in const declaration',
      type: 'MISSINGINITIALIZER',
      browser: 'Chrome'
    },
    {
      msg: 'missing = in const declaration',
      type: 'MISSINGINITIALIZER',
      browser: 'Firefox'
    },
    {
      msg: "const declared variable '{{}}' must have an initializer.",
      type: 'MISSINGINITIALIZER',
      browser: 'Safari'
    },
    {
      msg: 'Illegal return statement',
      type: 'BADRETURNORYIELD',
      browser: 'Chrome'
    },
    {
      msg: 'return not in function',
      type: 'BADRETURNORYIELD',
      browser: 'Firefox'
    },
    {
      msg: 'Return statements are only valid inside functions.',
      type: 'BADRETURNORYIELD',
      browser: 'Safari'
    }
  ],
  TypeError: [
    {
      msg: '{{.}} is not a function',
      type: 'NOTFUNC',
      browser: 'all'
    },
    {
      msg: "Cannot read property '{{}}' of null",
      type: 'READNULL',
      browser: 'Chrome'
    },
    {
      msg: "Cannot read properties of null \\(reading '{{}}'\\)",
      type: 'READNULL',
      browser: 'Chrome'
    },
    {
      msg: '{{.}} is null',
      type: 'READNULL',
      browser: 'Firefox'
    },
    {
      msg: "null is not an object \\(evaluating '{{.}}'\\)",
      type: 'READNULL',
      browser: 'Safari'
    },
    {
      msg: "Cannot read property '{{}}' of undefined",
      type: 'READUNDEFINED',
      browser: 'Chrome'
    },
    {
      msg: "Cannot read properties of undefined \\(reading '{{}}'\\)",
      type: 'READUNDEFINED',
      browser: 'Chrome'
    },
    {
      msg: '{{.}} is undefined',
      type: 'READUNDEFINED',
      browser: 'Firefox'
    },
    {
      msg: "undefined is not an object \\(evaluating '{{.}}'\\)",
      type: 'READUNDEFINED',
      browser: 'Safari'
    },
    {
      msg: 'Assignment to constant variable.',
      type: 'CONSTASSIGN',
      browser: 'Chrome'
    },
    {
      msg: 'invalid assignment to const {{.}}',
      type: 'CONSTASSIGN',
      browser: 'Firefox'
    },
    {
      msg: 'Attempted to assign to readonly property.',
      type: 'CONSTASSIGN',
      browser: 'Safari'
    }
  ]
};

export default strings;
