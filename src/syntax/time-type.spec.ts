import 'mocha';
import { checkCreateTable, checkTreeExpr } from './spec-utils';
import { BasicDataTypeDef } from './ast';

describe('Time and timestamp type precision', () => {
    for (const type of ['time', 'timestamp']) {
        for (const zone of ['with', 'without']) {
            const name = `${type} ${zone} time zone`;

            for (const precision of [0, 3, 6]) {
                const dataType: BasicDataTypeDef = { name, config: [precision] };
                const sqlType = `${type}(${precision}) ${zone} time zone`;

                checkCreateTable([
                    `create table test(value ${sqlType})`,
                    `CREATE TABLE test(value ${sqlType.toUpperCase()})`,
                ], {
                    type: 'create table',
                    name: { name: 'test' },
                    columns: [{
                        kind: 'column',
                        name: { name: 'value' },
                        dataType,
                    }],
                });

                checkTreeExpr(`'12:34:56'::${sqlType}`, {
                    type: 'cast',
                    operand: { type: 'string', value: '12:34:56' },
                    to: dataType,
                });
            }

            // Unparameterized type names must continue to work unchanged.
            checkTreeExpr(`'12:34:56'::${name}`, {
                type: 'cast',
                operand: { type: 'string', value: '12:34:56' },
                to: { name },
            });
        }

        // Ordinary precision without a zone qualifier takes a different rule.
        checkTreeExpr(`'12:34:56'::${type}(3)`, {
            type: 'cast',
            operand: { type: 'string', value: '12:34:56' },
            to: { name: type, config: [3] },
        });
    }
});
