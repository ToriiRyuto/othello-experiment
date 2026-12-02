export type StudentIdParity = 'odd' | 'even';

const MANAGEMENT_ORDERS: Record<StudentIdParity, number[]> = {
	odd: [1, 2, 3, 4],
	even: [1, 3, 2, 4]
};

export function getManagementOrder(parity: StudentIdParity): number[] {
	return [...MANAGEMENT_ORDERS[parity]];
}

export function getStudentIdParity(studentId: string): StudentIdParity | null {
	const lastDigit = studentId.match(/\d(?=[^\d]*$)/)?.[0];
	if (lastDigit === undefined) return null;
	return Number(lastDigit) % 2 === 0 ? 'even' : 'odd';
}

export function getNextManagementNumber(current: number, parity: StudentIdParity): number | null {
	const order = MANAGEMENT_ORDERS[parity];
	const index = order.indexOf(current);
	if (index < 0 || index === order.length - 1) return null;
	return order[index + 1];
}
