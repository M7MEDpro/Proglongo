import type { Lesson } from './types.ts';
import { hello } from './ch01/01-hello.ts';
import { lineByLine } from './ch01/02-line-by-line.ts';
import { errors } from './ch01/03-errors.ts';
import { variables } from './ch01/04-variables.ts';
import { types } from './ch01/05-types.ts';
import { math } from './ch01/06-math.ts';
import { input } from './ch01/07-input.ts';
import { constAuto } from './ch01/08-const.ts';
import { project } from './ch01/09-project.ts';
import { compare } from './ch02/01-compare.ts';
import { ifElse } from './ch02/02-if.ts';
import { logic } from './ch02/03-logic.ts';
import { nested } from './ch02/04-nested.ts';
import { switchCase } from './ch02/05-switch.ts';
import { ticketMachine } from './ch02/06-project.ts';
import { whileLoop } from './ch03/01-while.ts';
import { forLoop } from './ch03/02-for.ts';
import { doWhile } from './ch03/03-do-while.ts';
import { breakContinue } from './ch03/04-break.ts';
import { nestedLoops } from './ch03/05-nested.ts';
import { loopBugs } from './ch03/06-bugs.ts';
import { guessGame } from './ch03/07-project.ts';
import { firstFunction } from './ch04/01-first.ts';
import { parameters } from './ch04/02-params.ts';
import { returnValues } from './ch04/03-return.ts';
import { scope } from './ch04/04-scope.ts';
import { references } from './ch04/05-reference.ts';
import { constReferences } from './ch04/06-const-ref.ts';
import { overloading } from './ch04/07-overload.ts';
import { recursion } from './ch04/08-recursion.ts';
import { textToolkit } from './ch04/09-project.ts';
import { arrays } from './ch05/01-arrays.ts';
import { arrayLoops } from './ch05/02-loops.ts';
import { arrayFunctions } from './ch05/03-functions.ts';
import { vectors } from './ch05/04-vector.ts';
import { rangeFor } from './ch05/05-range.ts';
import { vectorFunctions } from './ch05/06-vector-functions.ts';
import { strings } from './ch05/07-strings.ts';
import { characters } from './ch05/08-chars.ts';
import { grids } from './ch05/09-grids.ts';
import { searching } from './ch05/10-search.ts';
import { sorting } from './ch05/11-sort.ts';
import { ticTacToe } from './ch05/12-project.ts';
import { ownComputer } from './ch06/01-computer.ts';
import { cleanCode } from './ch06/02-clean.ts';
import { building } from './ch06/03-build.ts';
import { headers } from './ch06/04-headers.ts';
import { headerRules } from './ch06/05-header-rules.ts';
import { namespaces } from './ch06/06-namespace.ts';
import { enumClass } from './ch06/07-enum.ts';
import { randomNumbers } from './ch06/08-random.ts';
import { debugging } from './ch06/09-debug.ts';
import { testing } from './ch06/10-tests.ts';
import { cmake } from './ch06/11-cmake.ts';
import { gitBasics } from './ch06/12-git.ts';
import { wordGame } from './ch06/13-project.ts';
import { bytesAndBits } from './ch07/01-bytes.ts';
import { numberLimits } from './ch07/02-limits.ts';
import { firstPointers } from './ch07/03-address.ts';
import { nullAndDangling } from './ch07/04-null.ts';
import { pointersAndArrays } from './ch07/05-arrays.ts';
import { constPointers } from './ch07/06-const.ts';
import { stackAndHeap } from './ch07/07-stack-heap.ts';
import { memoryBugs } from './ch07/08-wrong.ts';
import { functionPointers } from './ch07/09-functions.ts';
import { memoryDetective } from './ch07/10-project.ts';
import { structs } from './ch08/01-struct.ts';
import { structsInLists } from './ch08/02-struct-use.ts';
import { memberFunctions } from './ch08/03-methods.ts';
import { publicPrivate } from './ch08/04-private.ts';
import { constructors } from './ch08/05-constructor.ts';
import { thisPointer } from './ch08/06-this.ts';
import { constMembers } from './ch08/07-const.ts';
import { staticMembers } from './ch08/08-static.ts';
import { operators } from './ch08/09-operators.ts';
import { classFiles } from './ch08/10-files.ts';
import { bankProject } from './ch08/11-project.ts';
import { destructors } from './ch09/01-destructor.ts';
import { copying } from './ch09/02-copy.ts';
import { moving } from './ch09/03-move.ts';
import { ruleOfZero } from './ch09/04-rules.ts';
import { uniquePointers } from './ch09/05-unique.ts';
import { sharedPointers } from './ch09/06-shared.ts';
import { weakPointers } from './ch09/07-weak.ts';
import { ownVector } from './ch09/08-project.ts';
import { inheritance } from './ch10/01-base.ts';
import { protectedMembers } from './ch10/02-protected.ts';
import { virtualFunctions } from './ch10/03-virtual.ts';
import { overrideFinal } from './ch10/04-override.ts';
import { abstractClasses } from './ch10/05-abstract.ts';
import { virtualDestructors } from './ch10/06-destructor.ts';
import { slicing } from './ch10/07-slicing.ts';
import { dynamicCast } from './ch10/08-cast.ts';
import { composition } from './ch10/09-composition.ts';
import { shapesProject } from './ch10/10-project.ts';
import { pairs } from './ch11/01-pair.ts';
import { iterators } from './ch11/02-iterators.ts';
import { maps } from './ch11/03-map.ts';
import { sets } from './ch11/04-set.ts';
import { stackQueue } from './ch11/05-stack.ts';
import { bigO } from './ch11/06-big-o.ts';
import { chooseContainer } from './ch11/07-choose.ts';
import { wordCounter } from './ch11/08-project.ts';
import { lambdas } from './ch12/01-lambda.ts';
import { lambdaCaptures } from './ch12/02-capture.ts';
import { sortRules } from './ch12/03-sort.ts';
import { findIf } from './ch12/04-find.ts';
import { transformData } from './ch12/05-transform.ts';
import { removeItems } from './ch12/06-remove.ts';
import { sortedData } from './ch12/07-bound.ts';
import { stdFunction } from './ch12/08-function.ts';
import { twoPointers } from './ch12/09-pointers.ts';
import { backtracking } from './ch12/10-backtrack.ts';
import { searchEngine } from './ch12/11-project.ts';
import { exceptions } from './ch13/01-throw.ts';
import { ownExceptions } from './ch13/02-own.ts';
import { exceptionCleanup } from './ch13/03-cleanup.ts';
import { optionalValues } from './ch13/04-optional.ts';
import { readWriteFiles } from './ch13/05-files.ts';
import { stringStreams } from './ch13/06-sstream.ts';
import { fileSystem } from './ch13/07-filesystem.ts';
import { commandLine } from './ch13/08-args.ts';
import { todoProject } from './ch13/09-project.ts';
import { functionTemplates } from './ch14/01-functions.ts';
import { classTemplates } from './ch14/02-classes.ts';
import { templateHeaders } from './ch14/03-headers.ts';
import { specialization } from './ch14/04-special.ts';
import { variadicTemplates } from './ch14/05-variadic.ts';
import { compileTime } from './ch14/06-constexpr.ts';
import { concepts } from './ch14/07-concepts.ts';
import { stackProject } from './ch14/08-project.ts';
import { structuredBindings } from './ch15/01-bindings.ts';
import { ifWithVariable } from './ch15/02-ifinit.ts';
import { viewsLesson } from './ch15/03-views.ts';
import { variantLesson } from './ch15/04-variant.ts';
import { formatLesson } from './ch15/05-format.ts';
import { chronoLesson } from './ch15/06-chrono.ts';
import { rangesLesson } from './ch15/07-ranges.ts';
import { spaceshipLesson } from './ch15/08-spaceship.ts';
import { modulesLesson } from './ch15/09-modules.ts';
import { coroutinesLesson } from './ch15/10-coroutines.ts';
import { modernizeProject } from './ch15/11-project.ts';
import { threadsLesson } from './ch16/01-threads.ts';
import { mutexLesson } from './ch16/02-mutex.ts';
import { atomicLesson } from './ch16/03-atomic.ts';
import { waitingLesson } from './ch16/04-waiting.ts';
import { asyncLesson } from './ch16/05-async.ts';
import { measureLesson } from './ch16/06-measure.ts';
import { cacheLesson } from './ch16/07-cache.ts';
import { bitsLesson } from './ch16/08-bits.ts';
import { sanitizersLesson } from './ch16/09-sanitizers.ts';
import { nextLesson } from './ch16/10-next.ts';
import { capstoneProject } from './ch16/11-project.ts';

export const FOUNDATIONS: Lesson[] = [hello, lineByLine, errors, variables, types, math, input, constAuto, project];
export const DECISIONS: Lesson[] = [compare, ifElse, logic, nested, switchCase, ticketMachine];

export const LOOPS: Lesson[] = [whileLoop, forLoop, doWhile, breakContinue, nestedLoops, loopBugs, guessGame];

export const FUNCTIONS: Lesson[] = [
  firstFunction, parameters, returnValues, scope, references, constReferences, overloading, recursion, textToolkit,
];

export const ARRAYS: Lesson[] = [
  arrays, arrayLoops, arrayFunctions, vectors, rangeFor, vectorFunctions, strings, characters, grids, searching, sorting, ticTacToe,
];

export const STRUCTURE: Lesson[] = [
  ownComputer, cleanCode, building, headers, headerRules, namespaces,
  enumClass, randomNumbers, debugging, testing, cmake, gitBasics, wordGame,
];

export const MEMORY: Lesson[] = [
  bytesAndBits, numberLimits, firstPointers, nullAndDangling, pointersAndArrays, constPointers,
  stackAndHeap, memoryBugs, functionPointers, memoryDetective,
];

export const CLASSES: Lesson[] = [
  structs, structsInLists, memberFunctions, publicPrivate, constructors, thisPointer,
  constMembers, staticMembers, operators, classFiles, bankProject,
];

export const OWNERSHIP: Lesson[] = [
  destructors, copying, moving, ruleOfZero, uniquePointers, sharedPointers, weakPointers, ownVector,
];

export const INHERITANCE: Lesson[] = [
  inheritance, protectedMembers, virtualFunctions, overrideFinal, abstractClasses, virtualDestructors, slicing, dynamicCast, composition, shapesProject,
];

export const CONTAINERS: Lesson[] = [
  pairs, iterators, maps, sets, stackQueue, bigO, chooseContainer, wordCounter,
];

export const ALGORITHMS: Lesson[] = [
  lambdas, lambdaCaptures, sortRules, findIf, transformData, removeItems, sortedData, stdFunction, twoPointers, backtracking, searchEngine,
];

export const ERRORS: Lesson[] = [
  exceptions, ownExceptions, exceptionCleanup, optionalValues, readWriteFiles, stringStreams, fileSystem, commandLine, todoProject,
];

export const TEMPLATES: Lesson[] = [
  functionTemplates, classTemplates, templateHeaders, specialization, variadicTemplates, compileTime, concepts, stackProject,
];

export const MODERN: Lesson[] = [
  structuredBindings, ifWithVariable, viewsLesson, variantLesson, formatLesson, chronoLesson, rangesLesson, spaceshipLesson, modulesLesson, coroutinesLesson, modernizeProject,
];

export const CONCURRENCY: Lesson[] = [
  threadsLesson, mutexLesson, atomicLesson, waitingLesson, asyncLesson, measureLesson, cacheLesson, bitsLesson, sanitizersLesson, nextLesson, capstoneProject,
];

export const LESSONS: Lesson[] = [
  ...FOUNDATIONS, ...DECISIONS, ...LOOPS, ...FUNCTIONS, ...ARRAYS, ...STRUCTURE, ...MEMORY,
  ...CLASSES, ...OWNERSHIP, ...INHERITANCE, ...CONTAINERS, ...ALGORITHMS, ...ERRORS, ...TEMPLATES, ...MODERN, ...CONCURRENCY,
];
