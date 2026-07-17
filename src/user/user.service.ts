import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

export interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;
}

@Injectable()
export class UserService {
  public users: User[] = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@example.com',
      password: 'password',
    },
    {
      id: 2,
      name: 'Jane Doe',
      email: 'jane.doe@example.com',
      password: 'password',
    },
    {
      id: 3,
      name: 'Jim Doe',
      email: 'jim.doe@example.com',
      password: 'password',
    },
    {
      id: 4,
      name: 'Jill Doe',
      email: 'jill.doe@example.com',
      password: 'password',
    },
    {
      id: 5,
      name: 'Jack Doe',
      email: 'jack.doe@example.com',
      password: 'password',
    },
    {
      id: 6,
      name: 'Jill Doe',
      email: 'jill.doe@example.com',
      password: 'password',
    },
    {
      id: 7,
      name: 'Jill Doe',
      email: 'jill.doe@example.com',
      password: 'password',
    },
    {
      id: 8,
      name: 'Jill Doe',
      email: 'jill.doe@example.com',
      password: 'password',
    },
  ];

  create(createUserDto: CreateUserDto | undefined) {
    if (!createUserDto?.name || !createUserDto.email) {
      throw new BadRequestException('Name and email are required');
    }

    this.users.push(createUserDto);
    return {
      message: `User ${createUserDto.name} created successfully`,
      data: createUserDto,
    };
  }

  findAll(name: string = '') {
    return this.users.filter((user) =>
      user.name.toLowerCase().includes(name.toLowerCase()),
    );
  }

  findOne(id) {
    const user = this.users.find((user) => user.id === id);
    if (!user) {
      throw new NotFoundException({
        message: `User ${id} not found`,
        statusCode: 404,
        error: 'Not Found',
      });
    }

    return {
      message: `User ${id} found successfully`,
      data: user,
    };
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    if (updateUserDto.name !== undefined) {
      user.name = updateUserDto.name;
    }

    return {
      message: `User ${user.name} updated successfully`,
      data: user,
    };
  }

  remove(id: number) {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    this.users = this.users.filter((user) => user.id !== id);
    return {
      message: `User ${user.name} removed successfully`,
      data: user,
    };
  }
}
