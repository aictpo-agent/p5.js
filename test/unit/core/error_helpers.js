suite('Error Helpers', function() {
  var myp5;

  setup(function(done) {
    new p5(function(p) {
      p.setup = function() {
        myp5 = p;
        done();
      };
    });
  });

  teardown(function() {
    myp5.remove();
  });

  suite('friendly error logger', function() {
    test('basic', function() {
      assert.doesNotThrow(
        function() {
          p5._friendlyError('basic', 'basic');
        },
        Error,
        'got unwanted exception'
      );
    });
  });

  // unit tests for validateParameters
  suite('validateParameters: Numbers + optional Constant', function() {
    test('arc(): no friendly-err-msg', function() {
      assert.doesNotThrow(
        function() {
          p5._validateParameters('arc', [1, 1, 10.5, 10, 0, Math.PI, 'pie']);
        },
        Error,
        'got unwanted exception'
      );
    });
    test('arc(): missing param #4, #5', function() {
      assert.validationError(function() {
        p5._validateParameters('arc', [1, 1, 10.5, 10]);
      });
    });
    test('arc(): missing param #0', function() {
      assert.validationError(function() {
        p5._validateParameters('arc', [
          undefined,
          1,
          10.5,
          10,
          0,
          Math.PI,
          'pie'
        ]);
      });
    });
    test('arc(): missing param #4', function() {
      assert.validationError(function() {
        p5._validateParameters('arc', [
          1,
          1,
          10.5,
          10,
          undefined,
          Math.PI,
          'pie'
        ]);
      });
    });
    test('arc(): missing param #5', function() {
      assert.validationError(function() {
        p5._validateParameters('arc', [1, 1, 10.5, 10, 0, undefined, 'pie']);
      });
    });
    test('arc(): missing param #6, no friendly-err-msg', function() {
      assert.doesNotThrow(
        function() {
          p5._validateParameters('arc', [1, 1, 10.5, 10, 0, Math.PI]);
        },
        Error,
        'got unwanted exception'
      );
    });
    test('arc(): wrong param type at #0', function() {
      assert.validationError(function() {
        p5._validateParameters('arc', ['a', 1, 10.5, 10, 0, Math.PI, 'pie']);
      });
    });
  });

  suite('validateParameters: Numbers + optional Constant', function() {
    test('rect(): no friendly-err-msg', function() {
      assert.doesNotThrow(
        function() {
          p5._validateParameters('rect', [1, 1, 10.5, 10]);
        },
        Error,
        'got unwanted exception'
      );
    });
    test('rect(): wrong param type at #0', function() {
      assert.validationError(function() {
        p5._validateParameters('rect', ['a', 1, 10.5, 10, 0, Math.PI]);
      });
    });
  });

  suite(
    'validateParameters: class, multi-types + optional Numbers',
    function() {
      test('ambientLight(): no friendly-err-msg', function() {
        assert.doesNotThrow(
          function() {
            var c = myp5.color(255, 204, 0);
            p5._validateParameters('ambientLight', [c]);
          },
          Error,
          'got unwanted exception'
        );
      });
    }
  );

  suite('validateParameters: multi-format', function() {
    test('color(): no friendly-err-msg', function() {
      assert.doesNotThrow(
        function() {
          p5._validateParameters('color', [65]);
        },
        Error,
        'got unwanted exception'
      );
    });
    test('color(): no friendly-err-msg', function() {
      assert.doesNotThrow(
        function() {
          p5._validateParameters('color', [65, 0.5]);
        },
        Error,
        'got unwanted exception'
      );
    });
    test('color(): no friendly-err-msg', function() {
      assert.doesNotThrow(
        function() {
          p5._validateParameters('color', [255, 204, 0]);
        },
        Error,
        'got unwanted exception'
      );
    });
    test('color(): optional parameter, incorrect type', function() {
      assert.validationError(function() {
        p5._validateParameters('color', [0, 0, 0, 'A']);
      });
    });
    test('color(): extra parameter', function() {
      assert.validationError(function() {
        p5._validateParameters('color', [[0, 0, 0], 0]);
      });
    });
    test('color(): incorrect element type', function() {
      assert.validationError(function() {
        p5._validateParameters('color', [['A', 'B', 'C']]);
      });
    });
    test('color(): incorrect parameter count', function() {
      assert.validationError(function() {
        p5._validateParameters('color', ['A', 'A', 0, 0, 0, 0, 0, 0]);
      });
    });
  });

  // Repeated calls with an already-seen sequence of argument types should be
  // validated (and reported) only once, to avoid re-scoring on every frame and
  // flooding the console (HOME-202). These cases run with friendly errors
  // reported to the console rather than thrown, mirroring a real sketch.
  suite('validateParameters: argument-type cache', function() {
    var prevThrow;

    setup(function() {
      // In the minified build the FES is stripped to no-ops (p5.ValidationError
      // is absent), so there is nothing to report or cache — skip these cases.
      if (!p5.ValidationError) {
        this.skip();
      }
      prevThrow = p5._throwValidationErrors;
      p5._throwValidationErrors = false;
      p5._clearValidateParamsCache();
    });

    teardown(function() {
      p5._throwValidationErrors = prevThrow;
      p5._clearValidateParamsCache();
    });

    // run `fn` while counting console.log() calls
    var countLogs = function(fn) {
      var original = console.log;
      var count = 0;
      console.log = function() {
        count++;
      };
      try {
        fn();
      } finally {
        console.log = original;
      }
      return count;
    };

    test('repeated identical invalid call is reported only once', function() {
      var first = countLogs(function() {
        p5._validateParameters('color', ['r', 'g', 'b']);
      });
      assert.isAbove(first, 0, 'first invalid call should be reported');

      var repeats = countLogs(function() {
        for (var i = 0; i < 5; i++) {
          p5._validateParameters('color', ['r', 'g', 'b']);
        }
      });
      assert.equal(
        repeats,
        0,
        'repeated identical invalid calls should not be reported again'
      );
    });

    test('clearing the cache re-enables reporting', function() {
      var first = countLogs(function() {
        p5._validateParameters('color', ['r', 'g', 'b']);
      });
      assert.isAbove(first, 0);

      var suppressed = countLogs(function() {
        p5._validateParameters('color', ['r', 'g', 'b']);
      });
      assert.equal(suppressed, 0, 'second identical call is suppressed');

      p5._clearValidateParamsCache();
      var again = countLogs(function() {
        p5._validateParameters('color', ['r', 'g', 'b']);
      });
      assert.isAbove(again, 0, 'after clearing the cache it is reported again');
    });

    test('array vs flat arguments are cached independently', function() {
      var asArray = countLogs(function() {
        // one array argument with invalid element types
        p5._validateParameters('color', [['r', 'g', 'b']]);
      });
      assert.isAbove(asArray, 0);

      // three flat string arguments is a different type sequence and must not
      // be suppressed by the array call above
      var asFlat = countLogs(function() {
        p5._validateParameters('color', ['r', 'g', 'b']);
      });
      assert.isAbove(
        asFlat,
        0,
        'a differently-shaped call must not be suppressed by the cache'
      );
    });

    test('a valid repeated call stays silent', function() {
      var logs = countLogs(function() {
        for (var i = 0; i < 5; i++) {
          p5._validateParameters('color', [255, 204, 0]);
        }
      });
      assert.equal(logs, 0, 'valid calls should never be reported');
    });
  });

  suite('helpForMisusedAtTopLevelCode', function() {
    var help = function(msg) {
      var log = [];
      var logger = function(msg) {
        log.push(msg);
      };

      p5.prototype._helpForMisusedAtTopLevelCode({ message: msg }, logger);
      assert.equal(log.length, 1);
      return log[0];
    };

    test('help for constants is shown', function() {
      assert.match(
        help("'HALF_PI' is undefined"),
        /Did you just try to use p5\.js's HALF_PI constant\?/
      );
    });

    test('help for functions is shown', function() {
      assert.match(
        help("'smooth' is undefined"),
        /Did you just try to use p5\.js's smooth\(\) function\?/
      );
    });

    test('help for variables is shown', function() {
      assert.match(
        help("'focused' is undefined"),
        /Did you just try to use p5\.js's focused variable\?/
      );
    });
  });
});
