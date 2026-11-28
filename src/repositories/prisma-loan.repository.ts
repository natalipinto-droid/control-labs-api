const loan = await this.database.loan.create({
  data: {
    roomId: input.roomId,
    instructorId: input.instructorId,
    guardaId: input.guardaId,
    numeroPc: input.numeroPc
  }
});
return this.toDomain(loan);